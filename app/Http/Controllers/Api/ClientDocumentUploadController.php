<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientDocument;
use App\Models\ClientDocumentCategory;
use App\Models\ClientUploadSession;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ClientDocumentUploadController extends Controller
{
    private const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];

    public function init(Request $request)
    {
        $this->pruneExpiredSessions();

        $user = $request->user();
        $activeKeys = ClientDocument::activeMonthKeys();
        $activeCategories = ClientDocumentCategory::activeNames();
        $isClientUser = $user->hasRole('Client') && ! $user->hasRole('Super Admin');

        $rules = [
            'month' => ['required', 'string', Rule::in($activeKeys)],
            'title' => 'nullable|string|max:255',
            'category' => ['required', 'string', 'max:80', Rule::in($activeCategories)],
            'notes' => 'nullable|string|max:2000',
            'file_name' => 'required|string|max:255',
            'file_size' => 'required|integer|min:1',
            'chunk_size' => 'required|integer|min:1024|max:16777216',
            'total_chunks' => 'required|integer|min:1|max:50000',
            'upload_id' => 'nullable|uuid',
        ];

        if (! $isClientUser) {
            $rules['client_id'] = 'required|integer|exists:clients,id';
        }

        $validated = $request->validate($rules, [
            'month.in' => 'Documents can only be uploaded for the previous or current month (from November 2026 onward).',
        ]);

        $resolvedTitle = trim((string) ($validated['title'] ?? ''));
        if ($resolvedTitle === '') {
            $baseName = trim(str_replace(['_', '-'], ' ', (string) pathinfo($validated['file_name'], PATHINFO_FILENAME)));
            $resolvedTitle = $baseName !== '' ? $baseName : $validated['file_name'];
        }

        $extension = strtolower(pathinfo($validated['file_name'], PATHINFO_EXTENSION));
        if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Only PDF (.pdf), Word (.doc, .docx), and Excel (.xls, .xlsx) files are allowed.',
                'errors' => [
                    'file' => ['Only PDF (.pdf), Word (.doc, .docx), and Excel (.xls, .xlsx) files are allowed.'],
                ],
            ], 422);
        }

        $expectedChunks = (int) ceil($validated['file_size'] / $validated['chunk_size']);
        if ($expectedChunks !== (int) $validated['total_chunks']) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid chunk metadata for the given file size.',
            ], 422);
        }

        if ($isClientUser) {
            $client = $user->client;
            if (! $client || ! $client->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your client account is inactive or missing.',
                ], 403);
            }
        } else {
            $client = Client::findOrFail($validated['client_id']);
        }

        if (! empty($validated['upload_id'])) {
            $existing = ClientUploadSession::where('upload_id', $validated['upload_id'])
                ->where('client_id', $client->id)
                ->where('file_name', $validated['file_name'])
                ->where('file_size_bytes', (int) $validated['file_size'])
                ->first();

            if ($existing) {
                if ($existing->status === 'completed' && $existing->document) {
                    return response()->json([
                        'success' => true,
                        'data' => [
                            'upload_id' => $existing->upload_id,
                            'status' => 'completed',
                            'chunk_size' => $existing->chunk_size,
                            'total_chunks' => $existing->total_chunks,
                            'uploaded_chunks' => range(0, $existing->total_chunks - 1),
                            'document' => $existing->document->load(['client:id,name,folder_slug', 'uploader:id,name']),
                        ],
                    ]);
                }

                if ($existing->status !== 'cancelled'
                    && $existing->expires_at->isFuture()
                    && $existing->chunk_size === (int) $validated['chunk_size']
                ) {
                    $existing->update([
                        'month' => $validated['month'],
                        'title' => $resolvedTitle,
                        'category' => $validated['category'],
                        'notes' => $validated['notes'] ?? null,
                        'expires_at' => now()->addHours(24),
                    ]);

                    return response()->json([
                        'success' => true,
                        'data' => [
                            'upload_id' => $existing->upload_id,
                            'status' => $existing->status,
                            'chunk_size' => $existing->chunk_size,
                            'total_chunks' => $existing->total_chunks,
                            'uploaded_chunks' => $existing->uploadedChunkIndices(),
                        ],
                    ]);
                }
            }
        }

        $session = ClientUploadSession::create([
            'upload_id' => (string) Str::uuid(),
            'client_id' => $client->id,
            'uploaded_by' => $user->id,
            'month' => $validated['month'],
            'title' => $resolvedTitle,
            'category' => $validated['category'],
            'notes' => $validated['notes'] ?? null,
            'file_name' => $validated['file_name'],
            'file_size_bytes' => (int) $validated['file_size'],
            'file_type' => $extension,
            'chunk_size' => (int) $validated['chunk_size'],
            'total_chunks' => (int) $validated['total_chunks'],
            'status' => 'uploading',
            'expires_at' => now()->addHours(24),
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'upload_id' => $session->upload_id,
                'status' => $session->status,
                'chunk_size' => $session->chunk_size,
                'total_chunks' => $session->total_chunks,
                'uploaded_chunks' => [],
            ],
        ], 201);
    }

    public function status(Request $request, string $uploadId)
    {
        $session = $this->findAuthorizedSession($request, $uploadId);

        if ($session->status === 'completed' && $session->document) {
            return response()->json([
                'success' => true,
                'data' => [
                    'upload_id' => $session->upload_id,
                    'status' => 'completed',
                    'chunk_size' => $session->chunk_size,
                    'total_chunks' => $session->total_chunks,
                    'uploaded_chunks' => range(0, $session->total_chunks - 1),
                    'document' => $session->document->load(['client:id,name,folder_slug', 'uploader:id,name']),
                ],
            ]);
        }

        if ($session->status === 'cancelled' || $session->expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'Upload session expired or was cancelled.',
            ], 410);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'upload_id' => $session->upload_id,
                'status' => $session->status,
                'chunk_size' => $session->chunk_size,
                'total_chunks' => $session->total_chunks,
                'uploaded_chunks' => $session->uploadedChunkIndices(),
            ],
        ]);
    }

    public function uploadChunk(Request $request, string $uploadId)
    {
        $session = $this->findAuthorizedSession($request, $uploadId);

        if ($session->status === 'completed' && $session->document) {
            return response()->json([
                'success' => true,
                'data' => [
                    'upload_id' => $session->upload_id,
                    'status' => 'completed',
                    'uploaded_count' => $session->total_chunks,
                ],
            ]);
        }

        if ($session->status === 'cancelled' || $session->expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'Upload session expired. Please start the upload again.',
            ], 410);
        }

        $validated = $request->validate([
            'chunk_index' => 'required|integer|min:0|max:'.($session->total_chunks - 1),
            'chunk' => 'required|file',
        ]);

        $chunkIndex = (int) $validated['chunk_index'];
        $chunkFile = $request->file('chunk');

        $expectedSize = $chunkIndex < ($session->total_chunks - 1)
            ? $session->chunk_size
            : ($session->file_size_bytes - (($session->total_chunks - 1) * $session->chunk_size));

        if ((int) $chunkFile->getSize() !== (int) $expectedSize) {
            return response()->json([
                'success' => false,
                'message' => "Chunk #{$chunkIndex} size mismatch (expected {$expectedSize} bytes, received {$chunkFile->getSize()} bytes).",
            ], 422);
        }

        $disk = Storage::disk('local');
        $disk->makeDirectory($session->chunkDirectory());
        $disk->putFileAs($session->chunkDirectory(), $chunkFile, "chunk_{$chunkIndex}.part");

        $session->update(['expires_at' => now()->addHours(24)]);

        return response()->json([
            'success' => true,
            'data' => [
                'upload_id' => $session->upload_id,
                'chunk_index' => $chunkIndex,
                'uploaded_count' => count($session->uploadedChunkIndices()),
            ],
        ]);
    }

    public function finalize(Request $request, string $uploadId)
    {
        $session = $this->findAuthorizedSession($request, $uploadId);

        $lock = Cache::lock("client_upload_finalize_{$uploadId}", 60);

        return $lock->block(15, function () use ($session) {
            $session->refresh();

            if ($session->status === 'completed' && $session->document) {
                return response()->json([
                    'success' => true,
                    'message' => 'Document uploaded successfully.',
                    'data' => $session->document->load(['client:id,name,folder_slug', 'uploader:id,name']),
                ]);
            }

            $existingDoc = ClientDocument::where('upload_id', $session->upload_id)->first();
            if ($existingDoc) {
                $session->update([
                    'status' => 'completed',
                    'client_document_id' => $existingDoc->id,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Document uploaded successfully.',
                    'data' => $existingDoc->load(['client:id,name,folder_slug', 'uploader:id,name']),
                ]);
            }

            if ($session->status === 'cancelled' || $session->expires_at->isPast()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Upload session expired or was cancelled.',
                ], 410);
            }

            $disk = Storage::disk('local');
            $missing = [];
            for ($i = 0; $i < $session->total_chunks; $i++) {
                if (! $disk->exists($session->chunkPath($i))) {
                    $missing[] = $i;
                }
            }

            if (! empty($missing)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Some file chunks are missing. Click Retry to upload the remaining parts.',
                    'missing_chunks' => $missing,
                ], 422);
            }

            $session->update(['status' => 'assembling']);

            $tmpRelPath = $session->chunkDirectory().'/assembled.tmp';
            $tmpAbsPath = $disk->path($tmpRelPath);

            $outHandle = fopen($tmpAbsPath, 'wb');
            if ($outHandle === false) {
                $session->update(['status' => 'uploading']);

                return response()->json([
                    'success' => false,
                    'message' => 'Unable to open temporary assembly file on server.',
                ], 500);
            }

            try {
                for ($i = 0; $i < $session->total_chunks; $i++) {
                    $chunkAbsPath = $disk->path($session->chunkPath($i));
                    $inHandle = fopen($chunkAbsPath, 'rb');
                    if ($inHandle === false) {
                        throw new \RuntimeException("Unable to read chunk #{$i}.");
                    }
                    try {
                        stream_copy_to_stream($inHandle, $outHandle);
                    } finally {
                        fclose($inHandle);
                    }
                }
            } catch (\Throwable $e) {
                fclose($outHandle);
                @unlink($tmpAbsPath);
                $session->update(['status' => 'uploading']);

                return response()->json([
                    'success' => false,
                    'message' => 'Failed while assembling uploaded chunks.',
                ], 500);
            }

            fclose($outHandle);
            clearstatcache(true, $tmpAbsPath);

            $assembledSize = @filesize($tmpAbsPath);
            if ($assembledSize !== $session->file_size_bytes) {
                @unlink($tmpAbsPath);
                $session->update(['status' => 'uploading']);

                return response()->json([
                    'success' => false,
                    'message' => 'Assembled file size did not match original file size. Please retry.',
                ], 422);
            }

            // Validate actual MIME content after reassembly
            $probeFile = new UploadedFile($tmpAbsPath, $session->file_name, null, null, true);
            $mimeValidator = Validator::make(
                ['file' => $probeFile],
                ['file' => 'required|file|mimes:pdf,doc,docx,xls,xlsx'],
                ['file.mimes' => 'Only PDF (.pdf), Word (.doc, .docx), and Excel (.xls, .xlsx) files are allowed.']
            );

            if ($mimeValidator->fails()) {
                @unlink($tmpAbsPath);
                $session->update(['status' => 'cancelled']);
                $disk->deleteDirectory($session->chunkDirectory());

                return response()->json([
                    'success' => false,
                    'message' => $mimeValidator->errors()->first('file'),
                    'errors' => $mimeValidator->errors(),
                ], 422);
            }

            $mimeType = $probeFile->getMimeType() ?: 'application/octet-stream';
            $client = $session->client;
            $monthMeta = ClientDocument::monthMeta($session->month);
            $folderPath = "client_documents/{$client->folder_slug}/{$monthMeta['folder']}";

            $safeName = preg_replace('/[^a-zA-Z0-9._-]/', '_', $session->file_name);
            $uniqueName = time().'_'.Str::lower(Str::random(4)).'_'.$safeName;
            $finalRelPath = "{$folderPath}/{$uniqueName}";

            $disk->makeDirectory($folderPath);
            $finalAbsPath = $disk->path($finalRelPath);

            if (! @rename($tmpAbsPath, $finalAbsPath)) {
                $readStream = fopen($tmpAbsPath, 'rb');
                $disk->put($finalRelPath, $readStream);
                if (is_resource($readStream)) {
                    fclose($readStream);
                }
                @unlink($tmpAbsPath);
            }

            $fileSizeText = $this->formatBytes($assembledSize);

            $document = DB::transaction(function () use ($session, $client, $monthMeta, $folderPath, $finalRelPath, $fileSizeText, $mimeType) {
                $doc = ClientDocument::create([
                    'client_id' => $client->id,
                    'uploaded_by' => $session->uploaded_by,
                    'upload_id' => $session->upload_id,
                    'month' => $monthMeta['month'],
                    'month_label' => $monthMeta['label'],
                    'folder_path' => $folderPath,
                    'title' => $session->title,
                    'category' => $session->category,
                    'notes' => $session->notes,
                    'file_path' => $finalRelPath,
                    'file_name' => $session->file_name,
                    'file_size' => $fileSizeText,
                    'file_type' => $session->file_type,
                    'mime_type' => $mimeType,
                ]);

                $session->update([
                    'status' => 'completed',
                    'client_document_id' => $doc->id,
                ]);

                return $doc;
            });

            $disk->deleteDirectory($session->chunkDirectory());

            return response()->json([
                'success' => true,
                'message' => 'Document uploaded successfully.',
                'data' => $document->load(['client:id,name,folder_slug', 'uploader:id,name']),
            ], 201);
        });
    }

    public function cancel(Request $request, string $uploadId)
    {
        $session = $this->findAuthorizedSession($request, $uploadId);

        if ($session->status !== 'completed') {
            $session->update(['status' => 'cancelled']);
            Storage::disk('local')->deleteDirectory($session->chunkDirectory());
        }

        return response()->json(['success' => true]);
    }

    private function findAuthorizedSession(Request $request, string $uploadId): ClientUploadSession
    {
        $session = ClientUploadSession::where('upload_id', $uploadId)->firstOrFail();
        $user = $request->user();

        if ($user->hasRole('Client') && ! $user->hasRole('Super Admin')) {
            $clientId = $user->client?->id;
            if (! $clientId || (int) $session->client_id !== (int) $clientId) {
                abort(403, 'Access denied to this upload session.');
            }
        }

        return $session;
    }

    private function pruneExpiredSessions(): void
    {
        $expired = ClientUploadSession::where('status', '!=', 'completed')
            ->where('expires_at', '<', now())
            ->limit(20)
            ->get();

        foreach ($expired as $old) {
            Storage::disk('local')->deleteDirectory($old->chunkDirectory());
            $old->delete();
        }
    }

    private function formatBytes(int $sizeInBytes): string
    {
        if ($sizeInBytes >= 1048576) {
            return number_format($sizeInBytes / 1048576, 2).' MB';
        }
        if ($sizeInBytes >= 1024) {
            return number_format($sizeInBytes / 1024, 1).' KB';
        }

        return $sizeInBytes.' B';
    }
}
