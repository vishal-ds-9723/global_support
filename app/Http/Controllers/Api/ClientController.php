<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientDocument;
use App\Models\ClientDocumentCategory;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $activeKeys = ClientDocument::activeMonthKeys();

        $clients = Client::query()
            ->withCount([
                'documents',
                'documents as active_documents_count' => fn ($q) => $q->whereIn('month', $activeKeys),
            ])
            ->withMax('documents as last_uploaded_at', 'created_at')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $clients,
            'active_months' => ClientDocument::activeMonths(),
        ]);
    }

    public function show(Client $client)
    {
        $activeMonths = ClientDocument::activeMonths();
        $activeKeys = array_column($activeMonths, 'month');

        $documents = $client->documents()
            ->with('uploader:id,name,email')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        // Build month folders: active months (Previous + Current) plus any archived months from 2026-11 onward
        $monthMap = [];
        foreach ($activeMonths as $m) {
            $monthMap[$m['month']] = [
                'month' => $m['month'],
                'label' => $m['label'],
                'folder_name' => $m['folder'],
                'folder_path' => "client_documents/{$client->folder_slug}/{$m['folder']}",
                'is_active_window' => true,
                'is_current' => $m['is_current'],
                'is_previous' => $m['is_previous'],
                'documents' => [],
            ];
        }

        foreach ($documents as $doc) {
            if (! isset($monthMap[$doc->month])) {
                $meta = ClientDocument::monthMeta($doc->month);
                $monthMap[$doc->month] = [
                    'month' => $meta['month'],
                    'label' => $meta['label'],
                    'folder_name' => $meta['folder'],
                    'folder_path' => $doc->folder_path,
                    'is_active_window' => in_array($doc->month, $activeKeys, true),
                    'is_current' => false,
                    'is_previous' => false,
                    'documents' => [],
                ];
            }
            $monthMap[$doc->month]['documents'][] = $doc;
        }

        krsort($monthMap);

        return response()->json([
            'success' => true,
            'data' => [
                'client' => $client,
                'active_months' => $activeMonths,
                'categories' => ClientDocumentCategory::activeNames(),
                'folders' => array_values($monthMap),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:users,email|unique:clients,email',
            'password' => 'required|string|min:8',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:1000',
            'notes' => 'nullable|string|max:2000',
            'is_active' => 'nullable|boolean',
        ]);

        $client = DB::transaction(function () use ($validated, $request) {
            $user = User::create([
                'name' => $validated['contact_person'] ?: $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            $user->syncRoles(['Client']);

            return Client::create([
                'user_id' => $user->id,
                'name' => $validated['name'],
                'folder_slug' => Client::buildFolderSlug($validated['name']),
                'contact_person' => $validated['contact_person'] ?? null,
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'is_active' => $request->boolean('is_active', true),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Client created successfully.',
            'data' => $client,
        ], 201);
    }

    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('clients', 'email')->ignore($client->id),
                Rule::unique('users', 'email')->ignore($client->user_id),
            ],
            'password' => 'nullable|string|min:8',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:1000',
            'notes' => 'nullable|string|max:2000',
            'is_active' => 'nullable|boolean',
        ]);

        DB::transaction(function () use ($client, $validated, $request) {
            $user = $client->user;
            if ($user) {
                $user->name = $validated['contact_person'] ?: $validated['name'];
                $user->email = $validated['email'];
                if (! empty($validated['password'])) {
                    $user->password = Hash::make($validated['password']);
                }
                $user->save();
            }

            $client->update([
                'name' => $validated['name'],
                'contact_person' => $validated['contact_person'] ?? null,
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'is_active' => $request->boolean('is_active', $client->is_active),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Client updated successfully.',
            'data' => $client->fresh(),
        ]);
    }

    public function destroy(Request $request, Client $client)
    {
        if (! $request->user()->hasRole('Super Admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Only Super Admin can delete a client.',
            ], 403);
        }

        $folder = "client_documents/{$client->folder_slug}";

        DB::transaction(function () use ($client) {
            $user = $client->user;
            $client->documents()->delete();
            $client->delete();
            if ($user) {
                $user->tokens()->delete();
                $user->delete();
            }
        });

        Storage::disk('local')->deleteDirectory($folder);

        return response()->json([
            'success' => true,
            'message' => 'Client and all stored documents deleted successfully.',
        ]);
    }
}
