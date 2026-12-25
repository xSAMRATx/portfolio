<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_log_in_whatever_email_casing_is_used(): void
    {
        // Seeded/stored with mixed casing must not lock the admin out.
        User::factory()->create(['email' => 'Admin@Example.COM', 'password' => 'secret-pass-123']);

        $token = $this->postJson('/api/admin/login', ['email' => '  ADMIN@example.com ', 'password' => 'secret-pass-123'])
            ->assertOk()
            ->assertJsonPath('user.email', 'admin@example.com')
            ->json('token');

        $this->withToken($token)->getJson('/api/admin/me')->assertOk();
        $this->withToken($token)->postJson('/api/admin/logout')->assertNoContent();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_wrong_password_is_rejected_and_admin_api_needs_login(): void
    {
        User::factory()->create(['email' => 'admin@example.com']);

        $this->postJson('/api/admin/login', ['email' => 'admin@example.com', 'password' => 'nope'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_seeder_repairs_a_mixed_case_admin_and_refuses_a_short_password(): void
    {
        User::factory()->create(['email' => 'Admin@Example.com']);
        config(['portfolio.admin_email' => 'ADMIN@example.com', 'portfolio.admin_password' => 'secret-pass-123']);

        $this->seed(AdminUserSeeder::class);

        // Same account updated (not a second one), stored lower-case, new password works.
        $this->assertSame(1, User::count());
        $this->postJson('/api/admin/login', ['email' => 'admin@example.com', 'password' => 'secret-pass-123'])->assertOk();

        config(['portfolio.admin_password' => 'short']);
        $this->seed(AdminUserSeeder::class);
        $this->postJson('/api/admin/login', ['email' => 'admin@example.com', 'password' => 'secret-pass-123'])->assertOk();
    }
}
