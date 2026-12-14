<?php

use App\Mail\MailContent;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use App\Models\User;
use App\Scheduling\Outbox;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);

it('renders every workspace module with isolated demo data', function (): void {
    $this->seed(DemoSeeder::class);
    $this->actingAs(User::sole());
    foreach (['inbox', 'starred', 'drafts', 'scheduled', 'sent', 'archive', 'trash', 'history', 'calendar', 'tasks', 'health', 'analytics', 'integrations', 'agents', 'approvals', 'workflows', 'campaigns', 'settings'] as $view) {
        $this->get(route('dashboard', ['view' => $view]))->assertOk()->assertDontSee('smtp_password');
    }
    $this->assertDatabaseCount('messages', 8);
});
it('honors suppression even after a message has entered the queue', function (): void {
    $this->freezeTime();
    $message = OutboxMessage::factory()->create();
    $this->actingAs(User::findOrFail($message->account->user_id));
    app(Outbox::class)->enqueue();
    $this->post(route('suppress'), ['email' => $message->recipients['to'][0]])->assertSessionHasNoErrors();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('outbox_messages', ['status' => 'review']);
    $this->assertDatabaseCount('send_attempts', 0);
});
it('rejects duplicate addresses, unsafe files and forged senders', function (): void {
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $data = ['mode' => 'now', 'token' => fake()->uuid(), 'revision' => 0, 'account' => $account->id, 'to' => 'a@example.org', 'subject' => 'Hello', 'body' => 'Test', 'timezone' => 'UTC'];
    $this->postJson(route('compose'), $data + ['cc' => 'A@example.org'])->assertInvalid('cc');
    $this->postJson(route('compose'), $data + ['files' => [UploadedFile::fake()->createWithContent('unsafe.php', '<?php')]])->assertInvalid('files.0');
    $this->postJson(route('compose'), array_replace($data, ['account' => MailAccount::factory()->create()->id]))->assertNotFound();
    $this->assertDatabaseCount('outbox_messages', 0);
});
it('retains threading and refuses edits after a claim', function (): void {
    $this->freezeTime();
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $source = DB::table('messages')->insertGetId(['mail_account_id' => $account->id, 'uid' => 1, 'validity' => 1, 'sender' => 'a@example.org', 'subject' => 'Hello', 'message_id' => 'previous@example.org', 'received_at' => now()]);
    $data = ['mode' => 'now', 'token' => fake()->uuid(), 'revision' => 0, 'account' => $account->id, 'to' => 'a@example.org', 'subject' => 'Re: Hello', 'body' => 'Hi', 'timezone' => 'UTC', 'reply' => $source];
    $this->postJson(route('compose'), $data)->assertOk();
    $message = OutboxMessage::sole();
    $mime = app(MailContent::class)->build($message)->toString();
    expect($mime)->toContain('In-Reply-To: <previous@example.org>')->toContain('References: <previous@example.org>');
    $outbox = app(Outbox::class);
    $outbox->enqueue();
    $outbox->claim($message->id, 2);
    $this->postJson(route('compose'), array_replace($data, ['revision' => 2]))->assertConflict();
    $this->patch(route('transition', $message->id), ['revision' => 2, 'action' => 'cancel'])->assertSessionHasErrors('status');
    expect($outbox->claim($message->id, 2))->toBeNull();
    $this->assertDatabaseCount('send_attempts', 1);
});
it('refuses unsafe archive paths without extracting them', function (): void {
    $path = tempnam(sys_get_temp_dir(), 'airmail');
    $zip = new ZipArchive;
    $this->beforeApplicationDestroyed(function () use ($path): void {
        if (is_file($path)) {
            unlink($path);
        }
    });
    $zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE);
    $zip->addFromString('../unexpected.eml', "To: test@example.org\r\nSubject: Test\r\n\r\nHello");
    $zip->close();
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $this->postJson(route('previewBatch'), ['account' => $account->id, 'when' => now()->addDay()->format('Y-m-d\TH:i'), 'timezone' => 'UTC', 'name' => 'Import', 'file' => UploadedFile::fake()->createWithContent('unsafe.zip', file_get_contents($path))])->assertInvalid('file');
    $this->assertDatabaseCount('campaigns',0);
});
