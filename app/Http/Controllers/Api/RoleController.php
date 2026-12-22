<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index()
    {
        // withCount('users') sanctum guard ke saath fail hota hai (guard_name ke bina user model nahi milta),
        // isliye har role instance par count nikalte hain
        $roles = Role::with('permissions:id,name')
            ->orderBy('id')
            ->get(['id', 'name', 'guard_name', 'created_at'])
            ->each(fn (Role $role) => $role->users_count = $role->users()->count());

        return response()->json(['success' => true, 'data' => $roles]);
    }

    public function permissions()
    {
        return response()->json([
            'success' => true,
            'data' => Permission::orderBy('id')->pluck('name'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:roles,name',
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role = Role::create(['name' => $validated['name'], 'guard_name' => 'web']);
        $role->syncPermissions($validated['permissions'] ?? []);

        return response()->json([
            'success' => true,
            'message' => 'User type created successfully',
            'data' => $role->load('permissions:id,name'),
        ], 201);
    }

    public function update(Request $request, Role $role)
    {
        if ($role->name === 'Super Admin') {
            return response()->json(['success' => false, 'message' => 'Super Admin role cannot be modified.'], 422);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')->ignore($role->id)],
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role->update(['name' => $validated['name']]);
        $role->syncPermissions($validated['permissions'] ?? []);

        return response()->json([
            'success' => true,
            'message' => 'User type updated successfully',
            'data' => $role->load('permissions:id,name'),
        ]);
    }

    public function destroy(Role $role)
    {
        if ($role->name === 'Super Admin') {
            return response()->json(['success' => false, 'message' => 'Super Admin role cannot be deleted.'], 422);
        }

        if ($role->users()->exists()) {
            return response()->json(['success' => false, 'message' => 'This user type is assigned to users. Reassign them first.'], 422);
        }

        $role->delete();

        return response()->json(['success' => true, 'message' => 'User type deleted successfully']);
    }
}
