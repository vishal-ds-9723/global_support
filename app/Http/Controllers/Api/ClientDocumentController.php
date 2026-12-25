<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientDocument;
use App\Models\ClientDocumentCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ClientDocumentController extends Controller
{
    public function meta(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => [
                'planning_start' => ClientDocument::PLANNING_START_MONTH,
                'active_months' => ClientDocument::activeMonths(),
                'categories' => ClientDocumentCategory::activeNames(),
                'client' => $request->user()->client,
            ],
        ]);
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $activeMonths = ClientDocument::activeMonths();
        $activeKeys = array_column($activeMonths, 'month');

        $query = ClientDocument::with(['client:id,name,folder_slug', 'uploader:id,name']);

        if ($user->hasRole('Client') && ! $user->hasRole('Super Admin')) {
            $client = $user->client;
            if (! $client) {
                return response()->json(['success' => false, 'message' => 'Client profile not found.'], 404);
            }

            // Clients see ONLY previous and current month (from November 2026 onward)
            $query->where('client_id', $client->id)->whereIn('month', $activeKeys);

            if ($request->filled('month') && $request->month !== 'all') {
                if (! in_array($request->month, $activeKeys, true)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Only previous and current month documents are accessible.',
                    ], 403);
                }
                $query->where('month', $request->month);
            }
        } else {
            if ($request->filled('client_id')) {
                $query->where('client_id', $request->integer('client_id'));
            }
            if ($request->filled('month')) {
                if ($request->month === 'active') {
                    $query->whereIn('month', $activeKeys);
                } elseif ($request->month !== 'all') {
                    $query->where('month', $request->month);
                }
            }
        }

        if ($request->filled('category') && $request->category !== 'All') {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('file_name', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%");
            });
        }

        $documents = $query->orderByDesc('created_at')->orderByDesc('id')->get();

        return response()->json([
            'success' => true,
            'data' => $documents,
            'active_months' => $activeMonths,
            'categories' => ClientDocumentCategory::activeNames(),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $activeKeys = ClientDocument::activeMonthKeys();
        $activeCategories = ClientDocumentCategory::activeNames();
        $isClientUser = $user->hasRole('Client') && ! $user->hasRole('Super Admin');

        $rules = [
            'month' => ['required', 'string', Rule::in($activeKeys)],
            'title' => 'nullable|string|max:255',
            'category' => ['required', 'string', 'max:80', Rule::in($activeCategories)],
            'notes' => 'nullable|string|max:2000',
            'file' => 'required|file|mimes:pdf,doc,docx,xls,xlsx',
        ];

        if (! $isClientUser) {
            $rules['client_id'] = 'required|integer|exists:clients,id';
        }

        $validated = $request->validate($rules, [
            'month.in' => 'Documents can only be uploaded for the previous or current month (from November 2026 onward).',
            'file.mimes' => 'Only PDF (.pdf), Word (.doc, .docx), and Excel (.xls, .xlsx) files are allowed.',
        ]);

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

        $monthMeta = ClientDocument::monthMeta($validated['month']);
        $folderPath = "client_documents/{$client->folder_slug}/{$monthMeta['folder']}";

        $file = $request->file('file');
        $originalName = $file->getClientOriginalName();
        $resolvedTitle = trim((string) ($validated['title'] ?? ''));
        if ($resolvedTitle === '') {
            $baseName = trim(str_replace(['_', '-'], ' ', (string) pathinfo($originalName, PATHINFO_FILENAME)));
            $resolvedTitle = $baseName !== '' ? $baseName : $originalName;
        }
        $extension = strtolower($file->getClientOriginalExtension());
        $sizeInBytes = $file->getSize();
        $mimeType = $file->getMimeType();

        if ($sizeInBytes >= 1048576) {
            $fileSize = number_format($sizeInBytes / 1048576, 2).' MB';
        } elseif ($sizeInBytes >= 1024) {
            $fileSize = number_format($sizeInBytes / 1024, 1).' KB';
        } else {
            $fileSize = $sizeInBytes.' B';
        }

        $safeName = preg_replace('/[^a-zA-Z0-9._-]/', '_', $originalName);
        $uniqueName = time().'_'.Str::lower(Str::random(4)).'_'.$safeName;

        $storedPath = Storage::disk('local')->putFileAs($folderPath, $file, $uniqueName);

        $document = ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $user->id,
            'month' => $monthMeta['month'],
            'month_label' => $monthMeta['label'],
            'folder_path' => $folderPath,
            'title' => $resolvedTitle,
            'category' => $validated['category'],
            'notes' => $validated['notes'] ?? null,
            'file_path' => $storedPath,
            'file_name' => $originalName,
            'file_size' => $fileSize,
            'file_type' => $extension,
            'mime_type' => $mimeType,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Document uploaded successfully.',
            'data' => $document->load(['client:id,name,folder_slug', 'uploader:id,name']),
        ], 201);
    }

    public function preview(Request $request, ClientDocument $clientDocument)
    {
        if ($denied = $this->authorizeAccess($request, $clientDocument)) {
            return $denied;
        }

        if (! Storage::disk('local')->exists($clientDocument->file_path)) {
            return response()->json(['success' => false, 'message' => 'File not found on server.'], 404);
        }

        $ext = strtolower((string) ($clientDocument->file_type ?: pathinfo($clientDocument->file_name, PATHINFO_EXTENSION)));
        $absolutePath = Storage::disk('local')->path($clientDocument->file_path);

        if ($ext === 'pdf') {
            return response()->json([
                'success' => true,
                'data' => ['kind' => 'pdf'],
            ]);
        }

        if ($ext === 'xlsx') {
            return response()->json([
                'success' => true,
                'data' => $this->parseXlsxPreview($absolutePath),
            ]);
        }

        if ($ext === 'docx') {
            return response()->json([
                'success' => true,
                'data' => $this->parseDocxPreview($absolutePath),
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'kind' => 'unsupported',
                'file_type' => $ext,
                'message' => 'Inline preview is supported for PDF, DOCX, and XLSX files. Click Download to open this file.',
            ],
        ]);
    }

    public function download(Request $request, ClientDocument $clientDocument)
    {
        if ($denied = $this->authorizeAccess($request, $clientDocument)) {
            return $denied;
        }

        if (! Storage::disk('local')->exists($clientDocument->file_path)) {
            return response()->json(['success' => false, 'message' => 'File not found on server.'], 404);
        }

        $safeDownloadName = str_replace(['"', "\r", "\n"], '', $clientDocument->file_name);

        if ($request->boolean('inline')) {
            return Storage::disk('local')->response($clientDocument->file_path, $safeDownloadName);
        }

        return Storage::disk('local')->download($clientDocument->file_path, $safeDownloadName);
    }

    public function destroy(Request $request, ClientDocument $clientDocument)
    {
        if (! $request->user()->hasRole('Super Admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Only Super Admin can delete client documents.',
            ], 403);
        }

        if ($clientDocument->file_path && Storage::disk('local')->exists($clientDocument->file_path)) {
            Storage::disk('local')->delete($clientDocument->file_path);
        }

        $clientDocument->delete();

        return response()->json([
            'success' => true,
            'message' => 'Document deleted successfully.',
        ]);
    }

    private function authorizeAccess(Request $request, ClientDocument $clientDocument)
    {
        $user = $request->user();
        $isClientUser = $user->hasRole('Client') && ! $user->hasRole('Super Admin');

        if ($isClientUser) {
            if ($user->client?->id !== $clientDocument->client_id) {
                return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
            }
            if (! in_array($clientDocument->month, ClientDocument::activeMonthKeys(), true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Only previous and current month documents are accessible.',
                ], 403);
            }
        } elseif (! $user->hasRole('Super Admin') && ! $user->can('client_documents.view')) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        return null;
    }

    private function parseXlsxPreview(string $path): array
    {
        $zip = new \ZipArchive();
        if ($zip->open($path) !== true) {
            return ['kind' => 'unsupported', 'message' => 'Unable to open spreadsheet for preview.'];
        }

        $sharedStrings = [];
        $ssXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($ssXml !== false) {
            $ss = @simplexml_load_string($ssXml);
            if ($ss && isset($ss->si)) {
                foreach ($ss->si as $si) {
                    if (isset($si->t)) {
                        $sharedStrings[] = (string) $si->t;
                    } else {
                        $parts = [];
                        foreach ($si->r as $r) {
                            $parts[] = (string) ($r->t ?? '');
                        }
                        $sharedStrings[] = implode('', $parts);
                    }
                }
            }
        }

        $sheetTargets = [];
        $wbXml = $zip->getFromName('xl/workbook.xml');
        $relsXml = $zip->getFromName('xl/_rels/workbook.xml.rels');
        $relMap = [];
        if ($relsXml !== false) {
            $rels = @simplexml_load_string($relsXml);
            if ($rels && isset($rels->Relationship)) {
                foreach ($rels->Relationship as $rel) {
                    $attrs = $rel->attributes();
                    $target = ltrim((string) $attrs['Target'], '/');
                    if (! str_starts_with($target, 'xl/')) {
                        $target = 'xl/'.$target;
                    }
                    $relMap[(string) $attrs['Id']] = $target;
                }
            }
        }

        if ($wbXml !== false) {
            $wb = @simplexml_load_string($wbXml);
            if ($wb && isset($wb->sheets->sheet)) {
                foreach ($wb->sheets->sheet as $sheet) {
                    $attrs = $sheet->attributes();
                    $rAttrs = $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships');
                    $rId = (string) ($rAttrs['id'] ?? '');
                    if ($rId && isset($relMap[$rId])) {
                        $sheetTargets[] = [
                            'name' => (string) $attrs['name'],
                            'path' => $relMap[$rId],
                        ];
                    }
                }
            }
        }

        if (empty($sheetTargets)) {
            $sheetTargets[] = ['name' => 'Sheet 1', 'path' => 'xl/worksheets/sheet1.xml'];
        }

        $sheets = [];
        foreach (array_slice($sheetTargets, 0, 8) as $target) {
            $xmlStr = $zip->getFromName($target['path']);
            if ($xmlStr === false) {
                continue;
            }
            $xml = @simplexml_load_string($xmlStr);
            if (! $xml || ! isset($xml->sheetData->row)) {
                $sheets[] = ['name' => $target['name'], 'rows' => [], 'truncated' => false];
                continue;
            }

            $rows = [];
            $maxCol = 0;
            $truncated = false;
            foreach ($xml->sheetData->row as $rowNode) {
                if (count($rows) >= 150) {
                    $truncated = true;
                    break;
                }
                $rowCells = [];
                foreach ($rowNode->c as $cell) {
                    $attrs = $cell->attributes();
                    $ref = (string) ($attrs['r'] ?? '');
                    $colLetters = preg_replace('/[0-9]/', '', $ref);
                    $colIdx = $colLetters !== '' ? $this->colLettersToIndex($colLetters) : count($rowCells);
                    if ($colIdx >= 30) {
                        continue;
                    }
                    $maxCol = max($maxCol, $colIdx);
                    $type = (string) ($attrs['t'] ?? '');
                    if ($type === 's') {
                        $idx = (int) ($cell->v ?? -1);
                        $val = $sharedStrings[$idx] ?? '';
                    } elseif ($type === 'inlineStr') {
                        $val = (string) ($cell->is->t ?? '');
                    } else {
                        $val = (string) ($cell->v ?? '');
                    }
                    $rowCells[$colIdx] = $val;
                }
                if (! empty($rowCells)) {
                    $normalized = [];
                    for ($i = 0; $i <= $maxCol; $i++) {
                        $normalized[] = $rowCells[$i] ?? '';
                    }
                    $rows[] = $normalized;
                }
            }
            // Pad rows to uniform width
            foreach ($rows as &$r) {
                while (count($r) <= $maxCol) {
                    $r[] = '';
                }
            }
            unset($r);

            $sheets[] = [
                'name' => $target['name'],
                'rows' => $rows,
                'truncated' => $truncated,
            ];
        }

        $zip->close();

        return [
            'kind' => 'xlsx',
            'sheets' => $sheets,
        ];
    }

    private function colLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $index = 0;
        for ($i = 0; $i < strlen($letters); $i++) {
            $index = $index * 26 + (ord($letters[$i]) - 64);
        }
        return max(0, $index - 1);
    }

    private function parseDocxPreview(string $path): array
    {
        $zip = new \ZipArchive();
        if ($zip->open($path) !== true) {
            return ['kind' => 'unsupported', 'message' => 'Unable to open Word document for preview.'];
        }

        $xmlStr = $zip->getFromName('word/document.xml');
        $zip->close();

        if ($xmlStr === false) {
            return ['kind' => 'unsupported', 'message' => 'Unable to read Word document content.'];
        }

        $xml = @simplexml_load_string($xmlStr);
        if (! $xml) {
            return ['kind' => 'unsupported', 'message' => 'Unable to parse Word document XML.'];
        }

        $ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
        $body = $xml->children($ns)->body ?? null;
        if (! $body) {
            return ['kind' => 'docx', 'blocks' => [], 'truncated' => false];
        }

        $blocks = [];
        $truncated = false;
        foreach ($body->children($ns) as $child) {
            if (count($blocks) >= 300) {
                $truncated = true;
                break;
            }
            $name = $child->getName();
            if ($name === 'p') {
                $text = $this->extractDocxText($child, $ns);
                if (trim($text) !== '') {
                    $blocks[] = ['type' => 'paragraph', 'text' => $text];
                }
            } elseif ($name === 'tbl') {
                $rows = [];
                foreach ($child->children($ns) as $tr) {
                    if ($tr->getName() !== 'tr') continue;
                    $cells = [];
                    foreach ($tr->children($ns) as $tc) {
                        if ($tc->getName() !== 'tc') continue;
                        $cellParts = [];
                        foreach ($tc->children($ns) as $p) {
                            if ($p->getName() === 'p') {
                                $t = $this->extractDocxText($p, $ns);
                                if (trim($t) !== '') $cellParts[] = $t;
                            }
                        }
                        $cells[] = implode("\n", $cellParts);
                    }
                    if (! empty($cells)) $rows[] = $cells;
                }
                if (! empty($rows)) {
                    $blocks[] = ['type' => 'table', 'rows' => $rows];
                }
            }
        }

        return [
            'kind' => 'docx',
            'blocks' => $blocks,
            'truncated' => $truncated,
        ];
    }

    private function extractDocxText(\SimpleXMLElement $node, string $ns): string
    {
        $parts = [];
        $tNodes = $node->xpath('.//*[local-name()="t"]');
        if ($tNodes) {
            foreach ($tNodes as $t) {
                $parts[] = (string) $t;
            }
        }
        return implode('', $parts);
    }
}
