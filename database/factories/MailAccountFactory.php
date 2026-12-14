<?php

namespace Database\Factories;

use App\Models\MailAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<MailAccount> */
class MailAccountFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'name' => fake()->name(), 'email' => fake()->unique()->safeEmail(), 'smtp_host' => 'smtp.example.org', 'password' => fake()->password(), 'tested_at' => now()];
    }
}
