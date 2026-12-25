<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ClientAccountCreatedMail;
use App\Mail\ClientPasswordChangedByAdminMail;
use App\Models\Client;
use App\Models\ClientDocument;
use App\Models\ClientDocumentCategory;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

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

        $sizeMap = ClientDocument::query()
            ->whereIn('client_id', $clients->pluck('id'))
            ->get(['client_id', 'file_size'])
            ->groupBy('client_id');

        foreach ($clients as $client) {
            $bytes = 0;
            foreach ($sizeMap->get($client->id, collect()) as $doc) {
                $bytes += $this->parseFormattedSize($doc->file_size);
            }
            $client->setAttribute('total_size', $bytes > 0 ? $this->formatBytesLabel($bytes) : null);
        }

        return response()->json([
            'success' => true,
            'data' => $clients,
            'active_months' => ClientDocument::activeMonths(),
        ]);
    }

    private function parseFormattedSize(?string $label): int
    {
        if (! $label || ! preg_match('/^([\d.,]+)\s*(B|KB|MB|GB)$/i', trim($label), $m)) {
            return 0;
        }
        $num = (float) str_replace(',', '', $m[1]);
        return match (strtoupper($m[2])) {
            'GB' => (int) round($num * 1073741824),
            'MB' => (int) round($num * 1048576),
            'KB' => (int) round($num * 1024),
            default => (int) round($num),
        };
    }

    private function formatBytesLabel(int $bytes): string
    {
        if ($bytes >= 1073741824) {
            return number_format($bytes / 1073741824, 2).' GB';
        }
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 1).' MB';
        }
        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 1).' KB';
        }

        return $bytes.' B';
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
            'password' => 'nullable|string|min:8',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:1000',
            'notes' => 'nullable|string|max:2000',
            'is_active' => 'nullable|boolean',
        ]);

        $plainPassword = ! empty($validated['password'])
            ? $validated['password']
            : Client::generateOnboardingPassword($validated['name']);

        $client = DB::transaction(function () use ($validated, $request, $plainPassword) {
            $user = User::create([
                'name' => $validated['contact_person'] ?: $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($plainPassword),
            ]);

            $clientRole = Role::firstOrCreate(['name' => 'Client', 'guard_name' => 'web']);
            if ($clientRole->permissions()->count() === 0) {
                foreach (['sidebar.client_documents', 'client_documents.view', 'client_documents.upload'] as $permName) {
                    $clientRole->givePermissionTo(Permission::firstOrCreate(['name' => $permName, 'guard_name' => 'web']));
                }
            }

            $user->syncRoles([$clientRole]);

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
                'first_login_email_sent_at' => now(),
            ]);
        });

        $plainToken = Str::random(64);
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => mb_strtolower($client->email)],
            [
                'token' => Hash::make($plainToken),
                'created_at' => now(),
            ]
        );

        $setupUrl = $request->getSchemeAndHttpHost()
            .'/set-password?token='.urlencode($plainToken)
            .'&email='.urlencode($client->email);
        $clientId = $client->id;
        dispatch(function () use ($clientId, $setupUrl) {
            if (! Cache::add("client_created_mail_sent_{$clientId}", true, 3600)) {
                return;
            }
            $freshClient = Client::find($clientId);
            if (! $freshClient) {
                return;
            }
            try {
                Mail::to($freshClient->email)->send(new ClientAccountCreatedMail($freshClient, $setupUrl));
            } catch (\Throwable $e) {
                Cache::forget("client_created_mail_sent_{$clientId}");
                Log::error('Failed to send client account created email', [
                    'client_id' => $freshClient->id,
                    'email' => $freshClient->email,
                    'error' => $e->getMessage(),
                ]);
            }
        })->afterResponse();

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

        $passwordChanged = ! empty($validated['password']);

        DB::transaction(function () use ($client, $validated, $request, $passwordChanged) {
            $user = $client->user;
            if ($user) {
                $user->name = $validated['contact_person'] ?: $validated['name'];
                $user->email = $validated['email'];
                if ($passwordChanged) {
                    $user->password = Hash::make($validated['password']);
                }
                $user->save();
            }

            $updateData = [
                'name' => $validated['name'],
                'contact_person' => $validated['contact_person'] ?? null,
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'is_active' => $request->boolean('is_active', $client->is_active),
            ];

            if ($passwordChanged && is_null($client->first_login_email_sent_at)) {
                $updateData['first_login_email_sent_at'] = now();
            }

            $client->update($updateData);

            if (! $updateData['is_active'] && $client->user) {
                $client->user->tokens()->delete();
            }
        });

        if ($passwordChanged) {
            $adminUser = $request->user();
            $changedByName = $adminUser?->name ?: ($adminUser?->email ?: 'Administrator');
            $changedAtIst = now('Asia/Kolkata')->format('d M Y, h:i A');
            $loginUrl = $this->resolvePortalLoginUrl($request);
            $clientId = $client->id;

            $changeNonce = Str::uuid()->toString();
            dispatch(function () use ($clientId, $changedByName, $changedAtIst, $loginUrl, $changeNonce) {
                if (! Cache::add("client_pw_changed_mail_{$changeNonce}", true, 3600)) {
                    return;
                }
                $freshClient = Client::find($clientId);
                if (! $freshClient) {
                    return;
                }
                try {
                    Mail::to($freshClient->email)->send(
                        new ClientPasswordChangedByAdminMail($freshClient, $changedByName, $changedAtIst, $loginUrl)
                    );
                } catch (\Throwable $e) {
                    Log::error('Failed to send client password changed email', [
                        'client_id' => $freshClient->id,
                        'email' => $freshClient->email,
                        'error' => $e->getMessage(),
                    ]);
                }
            })->afterResponse();
        }

        return response()->json([
            'success' => true,
            'message' => 'Client updated successfully.',
            'data' => $client->fresh(),
        ]);
    }

    public function toggleStatus(Request $request, Client $client)
    {
        $nextState = $request->has('is_active')
            ? $request->boolean('is_active')
            : ! $client->is_active;

        $client->update(['is_active' => $nextState]);

        if (! $nextState && $client->user) {
            $client->user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => $nextState
                ? "Client login enabled for {$client->name}."
                : "Client login disabled for {$client->name}.",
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

    private function resolvePortalLoginUrl(Request $request): string
    {
        $host = strtolower($request->getHost());
        $appUrl = rtrim((string) config('app.url'), '/');

        if (in_array($host, ['127.0.0.1', 'localhost'], true) && str_starts_with($appUrl, 'https://')) {
            return $appUrl.'/login';
        }

        return $request->getSchemeAndHttpHost().'/login';
    }
}
