<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClientDocument;
use App\Models\ClientDocumentCategory;
use App\Models\ClientUploadSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ClientDocumentCategoryController extends Controller
{
    public function index()
    {
        $counts = ClientDocument::query()
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category');

        $categories = ClientDocumentCategory::query()
            ->orderByDesc('id')
            ->get()
            ->map(function (ClientDocumentCategory $category) use ($counts) {
                $category->setAttribute('documents_count', (int) ($counts[$category->name] ?? 0));

                return $category;
            });

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:80',
            'is_active' => 'nullable|boolean',
        ]);

        $name = trim($validated['name']);
        if ($name === '') {
            return response()->json([
                'success' => false,
                'message' => 'Category name cannot be empty.',
                'errors' => ['name' => ['Category name cannot be empty.']],
            ], 422);
        }

        $duplicate = ClientDocumentCategory::whereRaw('LOWER(name) = ?', [mb_strtolower($name)])->exists();
        if ($duplicate) {
            return response()->json([
                'success' => false,
                'message' => 'This category already exists.',
                'errors' => ['name' => ['This category already exists.']],
            ], 422);
        }

        $category = ClientDocumentCategory::create([
            'name' => $name,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
            'created_by' => $request->user()?->id,
        ]);

        $category->setAttribute('documents_count', 0);

        return response()->json([
            'success' => true,
            'message' => 'Category created successfully.',
            'data' => $category,
        ], 201);
    }

    public function update(Request $request, ClientDocumentCategory $clientDocumentCategory)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:80',
            'is_active' => 'nullable|boolean',
        ]);

        $name = trim($validated['name']);
        if ($name === '') {
            return response()->json([
                'success' => false,
                'message' => 'Category name cannot be empty.',
                'errors' => ['name' => ['Category name cannot be empty.']],
            ], 422);
        }

        $duplicate = ClientDocumentCategory::whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
            ->where('id', '!=', $clientDocumentCategory->id)
            ->exists();

        if ($duplicate) {
            return response()->json([
                'success' => false,
                'message' => 'Another category with this name already exists.',
                'errors' => ['name' => ['Another category with this name already exists.']],
            ], 422);
        }

        $oldName = $clientDocumentCategory->name;
        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : $clientDocumentCategory->is_active;

        DB::transaction(function () use ($clientDocumentCategory, $oldName, $name, $isActive) {
            $clientDocumentCategory->update([
                'name' => $name,
                'is_active' => $isActive,
            ]);

            if ($oldName !== $name) {
                ClientDocument::where('category', $oldName)->update(['category' => $name]);
                ClientUploadSession::where('category', $oldName)->update(['category' => $name]);
            }
        });

        $docCount = ClientDocument::where('category', $name)->count();
        $clientDocumentCategory->setAttribute('documents_count', $docCount);

        return response()->json([
            'success' => true,
            'message' => 'Category updated successfully.',
            'data' => $clientDocumentCategory,
        ]);
    }

    public function destroy(ClientDocumentCategory $clientDocumentCategory)
    {
        $usedCount = ClientDocument::where('category', $clientDocumentCategory->name)->count();
        if ($usedCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete \"{$clientDocumentCategory->name}\" because {$usedCount} uploaded document(s) use it. Set it to Inactive instead.",
            ], 422);
        }

        $clientDocumentCategory->delete();

        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully.',
        ]);
    }
}
