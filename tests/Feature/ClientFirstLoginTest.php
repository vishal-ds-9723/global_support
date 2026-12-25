<?php

namespace Tests\Feature;

use App\Mail\ClientAccountCreatedMail;
use App\Mail\ClientPasswordChangedByAdminMail;
use App\Mail\ClientWelcomeMail;
use App\Models\Client;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ClientFirstLoginTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_check_email_returns_identical_response_for_unknown_email_and_sends_no_mail(): void
    {
        Mail::fake();

        $res = $this->postJson('/api/login/check-email', [
            'email' => 'nobody@example.com',
        ]);

        $res->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('step', 'password');

        Mail::assertNothingSent();

        $this->postJson('/api/login', [
            'email' => 'nobody@example.com',
            'password' => 'anything123',
        ])->assertStatus(401)->assertJsonPath('message', 'Invalid email or password');
    }

    public function test_first_time_client_receives_welcome_email_with_formatted_password_once_and_can_login_and_change_password(): void
    {
        Mail::fake();

        $superAdmin = User::factory()->create([
            'name' => 'Master Admin',
            'email' => 'admin12@gmail.com',
            'password' => bcrypt('12345678'),
        ]);
        $superAdmin->assignRole('Super Admin');

        // Super Admin creates a client without needing to specify a password
        $adminToken = $superAdmin->createToken('test-admin')->plainTextToken;
        $createRes = $this->withToken($adminToken)->postJson('/api/clients', [
            'name' => 'Acme Global Pvt Ltd',
            'contact_person' => 'Rohan Mehta',
            'email' => 'rohan@acmeglobal.com',
            'phone' => '9876543210',
        ]);
        $createRes->assertCreated();

        $setupUrl = null;

        Mail::assertSent(ClientAccountCreatedMail::class, function (ClientAccountCreatedMail $mail) use (&$setupUrl) {
            $setupUrl = $mail->setupUrl;
            $html = $mail->render();

            return $mail->hasTo('rohan@acmeglobal.com')
                && str_contains($html, 'Set Your Password')
                && str_contains($html, 'rohan@acmeglobal.com')
                && str_contains($html, 'do not share this setup link with anyone');
        });

        $this->assertNotNull($setupUrl);
        parse_str((string) parse_url($setupUrl, PHP_URL_QUERY), $setupQuery);
        $this->assertNotEmpty($setupQuery['token'] ?? null);
        $this->assertSame('rohan@acmeglobal.com', $setupQuery['email'] ?? null);

        $client = Client::where('email', 'rohan@acmeglobal.com')->firstOrFail();
        $this->assertNotNull($client->first_login_email_sent_at);

        // 2. check-email never overwrites password or sends duplicate email once created
        Mail::fake();
        $this->postJson('/api/login/check-email', [
            'email' => 'rohan@acmeglobal.com',
        ])->assertOk()->assertJsonPath('step', 'password');
        Mail::assertNothingSent();

        // 3. Client sets their password via setup link and signs in
        $initialPassword = 'ClientSetup@2026';
        $this->postJson('/api/client/reset-password', [
            'email' => 'rohan@acmeglobal.com',
            'token' => $setupQuery['token'],
            'password' => $initialPassword,
            'password_confirmation' => $initialPassword,
        ])->assertOk()->assertJsonPath('success', true);

        $this->app['auth']->forgetGuards();
        $loginRes = $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => $initialPassword,
        ]);
        $loginRes->assertOk()
            ->assertJsonPath('user.is_client', true)
            ->assertJsonPath('user.email', 'rohan@acmeglobal.com');
        $token = $loginRes->json('token');

        $client->refresh();
        $this->assertNotNull($client->first_logged_in_at);

        // 4. Client can change password independently
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->postJson('/api/change-password', [
            'current_password' => $initialPassword,
            'password' => 'NewSecret@2026',
            'password_confirmation' => 'NewSecret@2026',
        ])->assertOk();

        // New password works; old password no longer works
        $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => $initialPassword,
        ])->assertStatus(401);

        $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => 'NewSecret@2026',
        ])->assertOk();

        // 5. Super Admin check-email never touches Super Admin password or sends welcome email
        Mail::fake();
        $this->postJson('/api/login/check-email', [
            'email' => 'admin12@gmail.com',
        ])->assertOk()->assertJsonPath('step', 'password');
        Mail::assertNothingSent();

        $this->postJson('/api/login', [
            'email' => 'admin12@gmail.com',
            'password' => '12345678',
            'portal' => 'admin',
        ])->assertOk()->assertJsonPath('user.is_super_admin', true);

        // 6. Portal separation: admin rejected on client portal, client rejected on admin portal
        $this->postJson('/api/login', [
            'email' => 'admin12@gmail.com',
            'password' => '12345678',
            'portal' => 'client',
        ])->assertStatus(403);

        $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => 'NewSecret@2026',
            'portal' => 'admin',
        ])->assertStatus(403);

        // 7. Super Admin updating client WITHOUT password sends no password-changed mail
        Mail::fake();
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->putJson("/api/clients/{$client->id}", [
            'name' => 'Acme Global Pvt Ltd',
            'contact_person' => 'Rohan Mehta',
            'email' => 'rohan@acmeglobal.com',
            'phone' => '9999988888',
        ])->assertOk();
        Mail::assertNothingSent();

        // 8. Super Admin updating client WITH new password informs client with admin name + IST timestamp
        Mail::fake();
        $this->withToken($adminToken)->putJson("/api/clients/{$client->id}", [
            'name' => 'Acme Global Pvt Ltd',
            'contact_person' => 'Rohan Mehta',
            'email' => 'rohan@acmeglobal.com',
            'password' => 'AdminReset@2026',
        ])->assertOk();

        Mail::assertSent(ClientPasswordChangedByAdminMail::class, function (ClientPasswordChangedByAdminMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('rohan@acmeglobal.com')
                && str_contains($html, 'rohan@acmeglobal.com')
                && ! str_contains($html, 'AdminReset@2026')
                && str_contains($html, 'do not share your password with anyone')
                && str_contains($html, 'Master Admin')
                && str_contains($html, 'IST');
        });

        // 9. Admin disabling client revokes existing tokens & blocks login until re-enabled
        $clientLogin = $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => 'AdminReset@2026',
            'portal' => 'client',
        ])->assertOk();
        $clientToken = $clientLogin->json('token');

        $this->app['auth']->guard('web')->logout();
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)
            ->patchJson("/api/clients/{$client->id}/toggle-status", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        // Existing client token is revoked immediately
        $this->app['auth']->guard('web')->logout();
        $this->app['auth']->forgetGuards();
        $this->withToken($clientToken)
            ->getJson('/api/user')
            ->assertStatus(401);

        // Disabled client cannot sign in
        $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => 'AdminReset@2026',
            'portal' => 'client',
        ])->assertStatus(403);

        // Re-enabling restores client login
        $this->app['auth']->guard('web')->logout();
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)
            ->patchJson("/api/clients/{$client->id}/toggle-status", ['is_active' => true])
            ->assertOk()
            ->assertJsonPath('data.is_active', true);

        $this->postJson('/api/login', [
            'email' => 'rohan@acmeglobal.com',
            'password' => 'AdminReset@2026',
            'portal' => 'client',
        ])->assertOk();
    }
}
