<?php

namespace App\Http\Controllers;

use App\Mail\ClientPasswordResetMail;
use App\Mail\ClientWelcomeMail;
use App\Models\Client;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;

class AuthController extends Controller
{
    public function checkEmail(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        $isClient = $user && $user->hasRole('Client') && ! $user->hasRole('Super Admin');
        $client = $isClient ? $user->client : null;

        if ($client && $client->is_active && is_null($client->first_login_email_sent_at)) {
            $host = strtolower($request->getHost());
            $appUrl = rtrim((string) config('app.url'), '/');
            $loginUrl = (in_array($host, ['127.0.0.1', 'localhost'], true) && str_starts_with($appUrl, 'https://'))
                ? $appUrl.'/login'
                : $request->getSchemeAndHttpHost().'/login';
            $clientId = $client->id;
            $userId = $user->id;

            dispatch(function () use ($clientId, $userId, $loginUrl) {
                $lock = Cache::lock("client_welcome_mail_{$clientId}", 30);
                $lock->get(function () use ($clientId, $userId, $loginUrl) {
                    $freshClient = Client::find($clientId);
                    $freshUser = User::find($userId);

                    if (! $freshClient || ! $freshUser || ! $freshClient->is_active || ! is_null($freshClient->first_login_email_sent_at)) {
                        return;
                    }

                    $plainPassword = Client::generateOnboardingPassword($freshClient->name);
                    $freshUser->password = Hash::make($plainPassword);
                    $freshUser->save();

                    try {
                        Mail::to($freshUser->email)->send(new ClientWelcomeMail($freshClient, $plainPassword, $loginUrl));
                        $freshClient->forceFill(['first_login_email_sent_at' => now()])->save();
                    } catch (\Throwable $e) {
                        Log::error('Failed to send client welcome email', [
                            'client_id' => $freshClient->id,
                            'email' => $freshUser->email,
                            'error' => $e->getMessage(),
                        ]);
                    }
                });
            })->afterResponse();
        }

        return response()->json([
            'success' => true,
            'step' => 'password',
            'message' => 'Enter your password to continue. If this is your first client sign-in, check your email for your login password.',
        ]);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $portal = $request->input('portal'); // optional: 'client' | 'admin'

        if (Auth::guard('web')->attempt($credentials)) {
            $user = Auth::guard('web')->user();

            // Client ke domain par sirf usi organization se connected admin (ya Super Admin) login kar sakta hai
            $tenant = Organization::tenant();
            if ($tenant && ! $tenant->isAccessibleBy($user)) {
                return response()->json([
                    'success' => false,
                    'message' => 'This account is not an admin of '.$tenant->name.'.',
                ], 403);
            }

            $isClientOnly = $user->hasRole('Client') && ! $user->hasRole('Super Admin');

            if ($portal === 'admin' && $isClientOnly) {
                Auth::guard('web')->logout();

                return response()->json([
                    'success' => false,
                    'message' => 'This is the Admin login. Please sign in at the Client Portal (/login).',
                ], 403);
            }

            if ($portal === 'client' && ! $isClientOnly) {
                Auth::guard('web')->logout();

                return response()->json([
                    'success' => false,
                    'message' => 'Admin accounts must sign in from the Admin Login (/admin/login).',
                ], 403);
            }

            if ($user->hasRole('Client') && $user->client && ! $user->client->is_active) {
                Auth::guard('web')->logout();

                return response()->json([
                    'success' => false,
                    'message' => 'Your client account is inactive. Please contact administrator.',
                ], 403);
            }

            if ($user->hasRole('Client') && $user->client && is_null($user->client->first_logged_in_at)) {
                $user->client->forceFill(['first_logged_in_at' => now()])->save();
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

    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();
        if (! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect.',
                'errors' => [
                    'current_password' => ['Current password is incorrect.'],
                ],
            ], 422);
        }

        $user->password = Hash::make($validated['password']);
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Password updated successfully.',
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    public function clientForgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        $isEligibleClient = $user
            && $user->hasRole('Client')
            && ! $user->hasRole('Super Admin')
            && $user->client
            && $user->client->is_active;

        if ($isEligibleClient) {
            $plainToken = Str::random(64);
            $clientId = $user->client->id;
            $userEmail = $user->email;
            $resetUrl = $request->getSchemeAndHttpHost()
                .'/reset-password?token='.urlencode($plainToken)
                .'&email='.urlencode($userEmail);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => mb_strtolower($userEmail)],
                [
                    'token' => Hash::make($plainToken),
                    'created_at' => now(),
                ]
            );

            dispatch(function () use ($clientId, $userEmail, $resetUrl) {
                $freshClient = Client::find($clientId);
                if (! $freshClient || ! $freshClient->is_active) {
                    return;
                }
                try {
                    Mail::to($userEmail)->send(new ClientPasswordResetMail($freshClient, $resetUrl));
                } catch (\Throwable $e) {
                    Log::error('Failed to send client password reset email', [
                        'client_id' => $freshClient->id,
                        'email' => $userEmail,
                        'error' => $e->getMessage(),
                    ]);
                }
            })->afterResponse();
        }

        return response()->json([
            'success' => true,
            'message' => 'If a client account exists with this email, a password reset link has been sent.',
        ]);
    }

    public function clientResetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        $isEligibleClient = $user
            && $user->hasRole('Client')
            && ! $user->hasRole('Super Admin')
            && $user->client
            && $user->client->is_active;

        $record = DB::table('password_reset_tokens')
            ->whereRaw('LOWER(email) = ?', [$email])
            ->first();

        $isExpired = ! $record
            || ! $record->created_at
            || Carbon::parse($record->created_at)->lt(now()->subMinutes(60));

        if (! $isEligibleClient || $isExpired || ! Hash::check($validated['token'], $record->token)) {
            return response()->json([
                'success' => false,
                'message' => 'This password reset link is invalid or has expired.',
            ], 422);
        }

        DB::transaction(function () use ($user, $validated, $email) {
            $user->password = Hash::make($validated['password']);
            $user->save();

            DB::table('password_reset_tokens')->whereRaw('LOWER(email) = ?', [$email])->delete();
            $user->tokens()->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Your password has been reset successfully. You can now sign in with your new password.',
        ]);
    }
}
