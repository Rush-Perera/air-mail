<?php

namespace Database\Factories;

use App\Models\MailAccount;
use App\Models\OutboxMessage;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<OutboxMessage> */
class OutboxMessageFactory extends Factory
{
    public function definition(): array
    {
        return ['mail_account_id' => MailAccount::factory(), 'token' => fake()->uuid(), 'recipients' => ['to' => [fake()->safeEmail()], 'cc' => [], 'bcc' => []], 'subject' => fake()->sentence(), 'body' => fake()->paragraph(), 'status' => 'scheduled', 'send_at' => now(), 'available_at' => now()];
    }
}
