<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing') || User::exists() || config('workspace.live') || config('workspace.ai')) {
            throw new \RuntimeException('Demo requires a new local database with live mail and AI off.');
        }
        $password = Str::password(22, symbols: false);
        DB::transaction(function () use ($password): void {
            User::factory()->create(['name' => 'Alex Reed', 'email' => 'alex@example.test', 'password' => $password]);
            $this->call([MailAccountSeeder::class, OutboxMessageSeeder::class]);
        });
        $this->command?->info('Local demo login alex@example.test · '.$password);
    }
}
