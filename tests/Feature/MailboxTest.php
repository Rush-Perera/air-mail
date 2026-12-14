<?php

use App\Mail\ImapConnection;
use App\Mail\InboxSync;
use App\Mail\InternetMessage;
use App\Models\MailAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);

it('requires a trusted server and encrypts mailbox passwords', function (): void {
    $this->actingAs(User::factory()->create());
    $data = ['email' => 'mail@example.org', 'name' => 'Demo', 'password' => 'sensitive-test', 'smtp_host' => 'smtp.hostinger.com', 'smtp_port' => 465, 'enabled' => true, 'hourly_limit' => 10, 'start_hour' => 0, 'end_hour' => 24];
    $this->post(route('mailbox'), array_replace($data, ['smtp_host' => 'localhost']))->assertSessionHasErrors('smtp_host');
    $this->post(route('mailbox'), $data)->assertSessionHasNoErrors();
    $account = MailAccount::sole();
    expect($account->password)->toBe('sensitive-test');
    expect($account->getRawOriginal('password'))->not->toBe('sensitive-test');
    expect($account->toArray())->not->toHaveKey('password');
});
it('deduplicates headers and replaces the visible UID epoch', function (): void {
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $connection = Mockery::mock(ImapConnection::class);
    $connection->shouldReceive('open')->times(3)->andReturn(12, 12, 14);
    $connection->shouldReceive('next')->times(3)->andReturn([1]);
    $connection->shouldReceive('fetch')->with(1, true)->times(3)->andReturn("From: Alex <alex@example.org>\r\nSubject: Meeting\r\nMessage-ID: <123@example.org>\r\n\r\n");
    foreach (range(1, 3) as $round) {
        expect(app(InboxSync::class)->run($account, $connection))->toBeTrue();
    }
    $this->assertDatabaseCount('messages', 2);
    $this->get(route('dashboard'))->assertOk()->assertViewHas('page', fn (array $page): bool => $page['props']['rows']['total'] === 1 && $page['props']['rows']['data'][0]->sender === 'alex@example.org');
});
it('strips active HTML and remote references from the text view', function (): void {
    $value = app(InternetMessage::class)->text("Content-Type: text/html\r\n\r\nHi<img src=\"https://example.com/b.png\"><script></script>");
    expect($value)->toBe('Hi');
});
it('previews a batch without sending and rejects changed or repeated imports', function (): void {
    $this->travelTo('2026-12-14 01:00:00');
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $data = ['name' => 'Demo', 'account' => $account->id, 'when' => '2026-12-15T11:00', 'timezone' => 'Asia/Colombo', 'subject' => 'Hello {{name}}', 'body' => 'Hi', 'file' => UploadedFile::fake()->createWithContent('mail.csv', "name,email\nAlex,a@example.org\nJo,b@example.org")];
    $preview = $this->postJson(route('previewBatch'), $data)->assertOk()->assertJsonPath('rows.1.subject', 'Hello Jo');
    $this->assertDatabaseCount('outbox_messages', 0);
    $data['proof'] = $preview->json('proof');
    $this->postJson(route('batch'), array_replace($data, ['body' => 'Changed']))->assertConflict();
    $this->postJson(route('batch'), $data)->assertOk()->assertJsonPath('count', 2);
    $this->postJson(route('batch'), $data)->assertInvalid('file');
    $this->assertDatabaseCount('outbox_messages', 2);
    $this->assertDatabaseCount('send_attempts', 0);
});
it('rejects incomplete or duplicate imports', function (string $csv): void {
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $this->postJson(route('previewBatch'), ['account' => $account->id, 'name' => 'Demo', 'when' => now()->addYear()->format('Y-m-d\TH:i'), 'timezone' => 'UTC', 'subject' => '{{name}}', 'body' => 'Test', 'file' => UploadedFile::fake()->createWithContent('list.csv', "name,email\n".$csv)])->assertInvalid('file');
    $this->assertDatabaseCount('campaigns',0);
})->with([',a@example.org', "A,a@example.org\nB,A@example.org", 'A,no-address']);
