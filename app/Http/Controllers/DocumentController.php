<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class DocumentController extends Controller
{
    public const LABOUR_CODE_CATEGORIES = [
        'Code on Wages 2019',
        'Code on Social Security 2020',
        'Occupational Safety, Health and Working Conditions Code 2020',
        'Industrial Relations Code 2020',
    ];

    public function index(Request $request)
    {
        $query = Document::query();

        if ($request->has('category') && $request->category !== 'All') {
            $query->where('category', $request->category);
        }

        if ($request->has('content_type') && $request->content_type !== 'All') {
            $query->where('content_type', $request->content_type);
        }

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('file_name', 'like', "%{$search}%")
                  ->orWhere('video_name', 'like', "%{$search}%");
            });
        }

        $documents = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $documents
        ]);
    }

    public function stats()
    {
        $total = Document::count();
        $codeOnWages = Document::where('category', 'Code on Wages 2019')->count();
        $socialSecurity = Document::where('category', 'Code on Social Security 2020')->count();
        $oshCode = Document::where('category', 'Occupational Safety, Health and Working Conditions Code 2020')->count();
        $irCode = Document::where('category', 'Industrial Relations Code 2020')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'code_on_wages' => $codeOnWages,
                'social_security' => $socialSecurity,
                'osh_code' => $oshCode,
                'ir_code' => $irCode,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string',
            'content_type' => 'required|in:document,video,both',
            'description' => 'nullable|string|max:2000',
            'file' => 'nullable|file|mimes:pdf|max:51200', // Max 50 MB
            'video' => 'nullable|file|mimetypes:video/mp4,video/quicktime,video/webm,video/x-matroska,video/avi,video/mpeg,video/3gpp|max:102400', // Max 100 MB
            'is_public' => 'nullable|boolean',
            'document_date' => 'nullable|date',
        ]);


        $contentType = $validated['content_type'];

        $filePath = null;
        $fileName = null;
        $fileSize = null;
        $fileType = null;

        $videoPath = null;
        $videoName = null;
        $videoSize = null;

        // Process Document upload
        if (in_array($contentType, ['document', 'both']) && $request->hasFile('file')) {
            $file = $request->file('file');
            $originalName = $file->getClientOriginalName();
            $extension = strtolower($file->getClientOriginalExtension());
            $sizeInBytes = $file->getSize();

            if ($sizeInBytes >= 1048576) {
                $fileSize = number_format($sizeInBytes / 1048576, 2) . ' MB';
            } elseif ($sizeInBytes >= 1024) {
                $fileSize = number_format($sizeInBytes / 1024, 1) . ' KB';
            } else {
                $fileSize = $sizeInBytes . ' B';
            }

            $uniqueDocName = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $originalName);
            $docUploadDir = public_path('uploads/documents');

            if (!File::isDirectory($docUploadDir)) {
                File::makeDirectory($docUploadDir, 0755, true, true);
            }

            $file->move($docUploadDir, $uniqueDocName);
            $filePath = '/uploads/documents/' . $uniqueDocName;
            $fileName = $originalName;
            $fileType = $extension;
        }

        // Process Video upload
        if (in_array($contentType, ['video', 'both']) && $request->hasFile('video')) {
            $videoFile = $request->file('video');
            $originalVideoName = $videoFile->getClientOriginalName();
            $videoSizeInBytes = $videoFile->getSize();

            if ($videoSizeInBytes >= 1073741824) {
                $videoSize = number_format($videoSizeInBytes / 1073741824, 2) . ' GB';
            } elseif ($videoSizeInBytes >= 1048576) {
                $videoSize = number_format($videoSizeInBytes / 1048576, 2) . ' MB';
            } elseif ($videoSizeInBytes >= 1024) {
                $videoSize = number_format($videoSizeInBytes / 1024, 1) . ' KB';
            } else {
                $videoSize = $videoSizeInBytes . ' B';
            }

            $uniqueVideoName = time() . '_video_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $originalVideoName);
            $videoUploadDir = public_path('uploads/videos');

            if (!File::isDirectory($videoUploadDir)) {
                File::makeDirectory($videoUploadDir, 0755, true, true);
            }

            $videoFile->move($videoUploadDir, $uniqueVideoName);
            $videoPath = '/uploads/videos/' . $uniqueVideoName;
            $videoName = $originalVideoName;
        }

        $document = Document::create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'content_type' => $contentType,
            'description' => $validated['description'] ?? null,
            'document_date' => $validated['document_date'] ?? null,
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_size' => $fileSize,
            'file_type' => $fileType,
            'video_path' => $videoPath,
            'video_name' => $videoName,
            'video_size' => $videoSize,
            'is_public' => $request->boolean('is_public', true),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Resource uploaded successfully.',
            'data' => $document
        ], 201);
    }

    public function destroy($id)
    {
        $document = Document::findOrFail($id);

        // Delete document file if exists and not default asset
        if (!empty($document->file_path)) {
            $fullDocPath = public_path(ltrim($document->file_path, '/'));
            if (File::exists($fullDocPath) && !str_contains($document->file_path, 'assets/docs')) {
                File::delete($fullDocPath);
            }
        }

        // Delete video file if exists
        if (!empty($document->video_path)) {
            $fullVideoPath = public_path(ltrim($document->video_path, '/'));
            if (File::exists($fullVideoPath)) {
                File::delete($fullVideoPath);
            }
        }

        $document->delete();

        return response()->json([
            'success' => true,
            'message' => 'Resource deleted successfully.'
        ]);
    }
}
