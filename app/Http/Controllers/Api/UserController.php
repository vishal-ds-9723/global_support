<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::with(['roles:id,name', 'organizations:organizations.id,name'])
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->get(['id', 'name', 'email', 'created_at']);

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|string|exists:roles,name',
            'organization_ids' => 'nullable|array',
            'organization_ids.*' => 'integer|exists:organizations,id',
        ]);

        $this->ensureCanAssignRole($request, $validated['role']);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $user->syncRoles([$validated['role']]);
        $this->syncOrganizations($request, $user);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully',
            'data' => $user->load(['roles:id,name', 'organizations:organizations.id,name']),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
            'role' => 'required|string|exists:roles,name',
            'organization_ids' => 'nullable|array',
            'organization_ids.*' => 'integer|exists:organizations,id',
        ]);

        $this->ensureCanAssignRole($request, $validated['role']);

        // Khud ka Super Admin role nahi hata sakte, warna koi admin nahi bachega
        if ($user->id === $request->user()->id && $user->hasRole('Super Admin') && $validated['role'] !== 'Super Admin') {
            return response()->json(['success' => false, 'message' => 'You cannot remove your own Super Admin role.'], 422);
        }

        $user->fill([
            'name' => $validated['name'],
            'email' => $validated['email'],
        ]);

        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }

        $user->save();
        $user->syncRoles([$validated['role']]);
        $this->syncOrganizations($request, $user);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'data' => $user->load(['roles:id,name', 'organizations:organizations.id,name']),
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'You cannot delete your own account.'], 422);
        }

        if ($user->hasRole('Super Admin') && ! $request->user()->hasRole('Super Admin')) {
            return response()->json(['success' => false, 'message' => 'Only a Super Admin can delete a Super Admin.'], 403);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['success' => true, 'message' => 'User deleted successfully']);
    }

    /**
     * User ko organizations se connect karo (sirf wahi organizations jo current admin khud dekh sakta hai).
     */
    private function syncOrganizations(Request $request, User $user): void
    {
        if (! $request->has('organization_ids')) {
            return;
        }

        $allowed = Organization::accessibleBy($request->user())->pluck('id');
        $requested = collect($request->input('organization_ids', []))->map(fn ($id) => (int) $id);

        // Jin organizations ko current admin nahi dekh sakta, unke connection waise hi rehne do
        $untouchable = $user->organizations()->whereNotIn('organizations.id', $allowed)->pluck('organizations.id');

        $user->organizations()->sync($requested->intersect($allowed)->merge($untouchable)->unique()->values());
    }

    /**
     * Super Admin role sirf Super Admin hi assign kar sakta hai.
     */
    private function ensureCanAssignRole(Request $request, string $role): void
    {
        if ($role === 'Super Admin' && ! $request->user()->hasRole('Super Admin')) {
            abort(response()->json(['success' => false, 'message' => 'Only a Super Admin can assign the Super Admin role.'], 403));
        }
    }
}
