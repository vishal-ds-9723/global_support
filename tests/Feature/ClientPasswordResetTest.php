<?php

namespace Tests\Feature;

use App\Mail\ClientPasswordResetMail;
use App\Models\Client;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ClientPasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_active_client_can_request_and_complete_password_reset_and_old_tokens_are_revoked(): void
    {
        Mail::fake();

        $user = User::factory()->create([
            'name' => 'Rohan Mehta',
            'email' => 'rohan@clientco.com',
            'password' => Hash::make('OldSecret@2026'),
        ]);
        $user->syncRoles(['Client']);

        Client::create([
            'user_id' => $user->id,
            'name' => 'Client Co Pvt Ltd',
            'folder_slug' => 'Client Co Pvt Ltd',
            'contact_person' => 'Rohan Mehta',
            'email' => 'rohan@clientco.com',
            'is_active' => true,
        ]);

        // Existing active API token before reset
        $oldLogin = $this->postJson('/api/login', [
            'email' => 'rohan@clientco.com',
            'password' => 'OldSecret@2026',
            'portal' => 'client',
        ])->assertOk();
        $oldToken = $oldLogin->json('token');

        $capturedResetUrl = null;
        $this->postJson('/api/client/forgot-password', [
            'email' => 'ROHAN@clientco.com',
        ])->assertOk()->assertJsonPath('success', true);

        Mail::assertSent(ClientPasswordResetMail::class, function (ClientPasswordResetMail $mail) use (&$capturedResetUrl) {
            $capturedResetUrl = $mail->resetUrl;
            $html = $mail->render();

            return $mail->hasTo('rohan@clientco.com')
                && str_contains($html, 'Reset Password')
                && str_contains($html, 'Do not share this password reset link with anyone');
        });

        $this->assertNotNull($capturedResetUrl);
        parse_str((string) parse_url($capturedResetUrl, PHP_URL_QUERY), $query);
        $this->assertNotEmpty($query['token'] ?? null);
        $this->assertSame('rohan@clientco.com', $query['email'] ?? null);

        // Wrong token rejected
        $this->postJson('/api/client/reset-password', [
            'email' => 'rohan@clientco.com',
            'token' => 'wrong-token-value',
            'password' => 'NewClientPass@2026',
            'password_confirmation' => 'NewClientPass@2026',
        ])->assertStatus(422);

        // Valid token resets password
        $this->postJson('/api/client/reset-password', [
            'email' => 'rohan@clientco.com',
            'token' => $query['token'],
            'password' => 'NewClientPass@2026',
            'password_confirmation' => 'NewClientPass@2026',
        ])->assertOk()->assertJsonPath('success', true);

        // Token cannot be reused
        $this->postJson('/api/client/reset-password', [
            'email' => 'rohan@clientco.com',
            'token' => $query['token'],
            'password' => 'AnotherPass@2026',
            'password_confirmation' => 'AnotherPass@2026',
        ])->assertStatus(422);

        // Old Sanctum token revoked
        $this->app['auth']->guard('web')->logout();
        $this->app['auth']->forgetGuards();
        $this->withToken($oldToken)->getJson('/api/user')->assertStatus(401);

        // Old password fails, new password works
        $this->postJson('/api/login', [
            'email' => 'rohan@clientco.com',
            'password' => 'OldSecret@2026',
            'portal' => 'client',
        ])->assertStatus(401);

        $this->postJson('/api/login', [
            'email' => 'rohan@clientco.com',
            'password' => 'NewClientPass@2026',
            'portal' => 'client',
        ])->assertOk();
    }

    public function test_expired_reset_token_is_rejected(): void
    {
        $user = User::factory()->create([
            'email' => 'expired@clientco.com',
            'password' => Hash::make('OldSecret@2026'),
        ]);
        $user->syncRoles(['Client']);

        Client::create([
            'user_id' => $user->id,
            'name' => 'Expired Client',
            'folder_slug' => 'Expired Client',
            'email' => 'expired@clientco.com',
            'is_active' => true,
        ]);

        DB::table('password_reset_tokens')->insert([
            'email' => 'expired@clientco.com',
            'token' => Hash::make('stale-token-12345'),
            'created_at' => now()->subMinutes(61),
        ]);

        $this->postJson('/api/client/reset-password', [
            'email' => 'expired@clientco.com',
            'token' => 'stale-token-12345',
            'password' => 'NewClientPass@2026',
            'password_confirmation' => 'NewClientPass@2026',
        ])->assertStatus(422);
    }

    public function test_admins_inactive_clients_and_unknown_emails_never_receive_reset_emails(): void
    {
        Mail::fake();

        $admin = User::factory()->create([
            'email' => 'superadmin@globalsupport.org.in',
            'password' => Hash::make('AdminSecret@123'),
        ]);
        $admin->syncRoles(['Super Admin']);

        $inactiveUser = User::factory()->create([
            'email' => 'blocked@clientco.com',
            'password' => Hash::make('OldSecret@2026'),
        ]);
        $inactiveUser->syncRoles(['Client']);
        Client::create([
            'user_id' => $inactiveUser->id,
            'name' => 'Blocked Client',
            'folder_slug' => 'Blocked Client',
            'email' => 'blocked@clientco.com',
            'is_active' => false,
        ]);

        $expectedMsg = 'If a client account exists with this email, a password reset link has been sent.';

        foreach (['superadmin@globalsupport.org.in', 'blocked@clientco.com', 'unknown@nobody.com'] as $email) {
            $this->postJson('/api/client/forgot-password', ['email' => $email])
                ->assertOk()
                ->assertJsonPath('message', $expectedMsg);
        }

        Mail::assertNothingSent();
        $this->assertDatabaseCount('password_reset_tokens', 0);

        // Even with a manual token row, Super Admin & inactive client are blocked at reset endpoint
        DB::table('password_reset_tokens')->insert([
            'email' => 'superadmin@globalsupport.org.in',
            'token' => Hash::make('forced-token'),
            'created_at' => now(),
        ]);

        $this->postJson('/api/client/reset-password', [
            'email' => 'superadmin@globalsupport.org.in',
            'token' => 'forced-token',
            'password' => 'HackedPass@2026',
            'password_confirmation' => 'HackedPass@2026',
        ])->assertStatus(422);
    }
}
