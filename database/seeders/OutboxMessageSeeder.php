<?php

namespace Database\Seeders;

use App\Models\MailAccount;
use App\Models\OutboxMessage;
use Illuminate\Database\Seeder;

class OutboxMessageSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }
        $account = MailAccount::where('email', 'alex@studio.example')->sole();
        foreach (['Workshop feedback', 'Design review agenda', 'Follow up on artwork'] as $i => $subject) {
            $date = now()->addDays($i + 1);
            OutboxMessage::factory()->create(['mail_account_id' => $account->id, 'recipients' => ['to' => ['team@example.test'], 'cc' => [], 'bcc' => []], 'subject' => $subject, 'body' => 'Please share any notes before Thursday’s review.', 'send_at' => $date, 'available_at' => $date, 'status' => $i === 2 ? 'draft' : 'scheduled', 'sandbox' => true]);
        }
    }
}
