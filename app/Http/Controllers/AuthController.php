<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Organization;
use App\Models\User;
use Spatie\Permission\Models\Permission;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if (Auth::attempt($credentials)) {
            $user = Auth::user();

            // Client ke domain par sirf usi organization se connected admin (ya Super Admin) login kar sakta hai
            $tenant = Organization::tenant();
            if ($tenant && ! $tenant->isAccessibleBy($user)) {
                return response()->json([
                    'success' => false,
                    'message' => 'This account is not an admin of '.$tenant->name.'.',
                ], 403);
            }

            if ($user->hasRole('Client') && $user->client && ! $user->client->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your client account is inactive. Please contact administrator.',
                ], 403);
            }
            $token = $user->createToken('admin-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'token' => $token,
                'user' => self::userPayload($user),
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Invalid email or password'
        ], 401);
    }

    public function me(Request $request)
    {
        return response()->json(self::userPayload($request->user()));
    }

    /**
     * User ki basic info ke saath uske roles aur permissions.
     */
    public static function userPayload(User $user): array
    {
        $isSuperAdmin = $user->hasRole('Super Admin');
        $isClient = $user->hasRole('Client') && ! $isSuperAdmin;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->getRoleNames(),
            'is_super_admin' => $isSuperAdmin,
            'is_client' => $isClient,
            'client' => $isClient ? $user->client?->only(['id', 'name', 'contact_person', 'email', 'phone', 'is_active']) : null,
            'organizations_count' => ($isSuperAdmin || $user->hasRole('Admin')) ? Organization::count() : $user->organizations()->count(),
            'permissions' => $isSuperAdmin
                ? Permission::pluck('name')
                : $user->getAllPermissions()->pluck('name'),
        ];
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }
}
