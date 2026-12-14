<?php

namespace Database\Seeders;

use App\Models\MailAccount;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MailAccountSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }
        $user = User::where('email', 'alex@example.test')->sole();
        $boxes = collect(['alex@studio.example', 'alex@personal.example'])->map(fn (string $email) => MailAccount::factory()->create(['user_id' => $user->id, 'name' => 'Alex Reed', 'email' => $email, 'uid_validity' => 1, 'tested_at' => null, 'signature' => 'Alex Reed']));
        $letters = [
            ['Maya Chen', 'Launch day photography', 'Hi Alex,', "I’ve narrowed the contact sheet down to eight frames. The wide shot of the studio at sunrise is my pick for the opening spread.\n\nCan you take a look before our review on Thursday? I can have the final color pass ready the following morning.", 'Maya'],
            ['Noah Brooks', 'Revised drawings for the workshop', 'Hi Alex,', 'The millwork drawings now include the shorter shelving run you requested. Let me know if the clearances work for you.', 'Noah'],
            ['Olivia Reyes', 'Weekend cycling route', 'Hey Alex,', 'We’re meeting near the old station at seven on Saturday. I added a stop at the bakery.', 'Olivia'],
            ['Theo Martin', 'Quarterly planning notes', 'Alex,', 'Two open questions for next week. Which prototypes are ready for review, and who should lead the walkthrough?', 'Theo'],
            ['Freya Ellis', 'Studio opening · Friday', 'Hi there,', 'We have two seats left for Friday evening. You’re welcome to bring a friend.', 'Freya'],
            ['Sam Patel', 'Print proofs are ready', 'Hi Alex,', 'The letterpress proofs arrived this afternoon. The green ink looks especially good on the textured stock.', 'Sam'],
            ['Iris Silva', 'Project timeline', 'Hi Alex,', 'The revised delivery window works for the team. Thanks for the heads up.', 'Iris'],
            ['Alex Morgan', 'Field notes from the coast', 'Alex,', 'I finally organized the field notes. Happy to send over the full collection.', 'Alex'],
        ];
        foreach ($letters as $i => [$name,$subject,$greeting,$body,$sign]) {
            DB::table('messages')->insert(['mail_account_id' => $boxes[$i % 3 === 2 ? 1 : 0]->id, 'uid' => $i + 1, 'validity' => 1, 'sender' => strtolower($sign).'@example.test', 'sender_name' => $name, 'subject' => $subject, 'body' => $greeting."\n\n".$body."\n\nThanks,\n".$sign, 'received_at' => now()->subMinutes(12 + $i * 72), 'starred' => in_array($i, [1, 4]), 'unread' => in_array($i, [1, 2, 5]), 'message_id' => 'letter'.$i.'@example.test']);
        }
        foreach (['Design review', 'Supplier call', 'Creative stand-up'] as $i => $title) {
            DB::table('planner_items')->insert(['user_id' => $user->id, 'kind' => 'calendar', 'title' => $title, 'timezone' => 'Asia/Colombo', 'starts_at' => now()->addDays($i + 1), 'repeat' => 'none', 'minutes' => 30]);
        }
    }
}
