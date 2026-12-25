<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = mb_strtolower(trim((string) config('portfolio.admin_email')));
        $password = config('portfolio.admin_password');

        if (! $email || ! $password) {
            $this->command?->warn('ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipping admin user.');

            return;
        }

        if (strlen($password) < 8) {
            $this->command?->error('ADMIN_PASSWORD must be at least 8 characters — skipping admin user.');

            return;
        }

        // Match an existing account whatever casing it was seeded with, then store it lower-case.
        $admin = User::query()->whereRaw('lower(email) = ?', [$email])->first() ?? new User;
        $admin->forceFill([
            'name' => 'Admin',
            'email' => $email,
            'password' => Hash::make($password),
        ])->save();

        $this->command?->info("Admin user ready: {$email}");
    }
}
