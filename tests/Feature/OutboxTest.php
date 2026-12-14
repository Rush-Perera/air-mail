<?php

use App\Mail\MailContent;
use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use App\Models\User;
use App\Scheduling\LocalTime;
use App\Scheduling\Outbox;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);
it('denies registration and anonymous access', function (): void {
    $this->get('/register')->assertNotFound();
    $this->postJson(route('compose'))->assertUnauthorized();
});
it('saves a private draft and processes its Colombo schedule only once without a browser', function (): void {
    $this->travelTo('2026-12-14 00:00:00');
    Storage::fake('local');
    $account = MailAccount::factory()->create();
    $this->actingAs(User::findOrFail($account->user_id));
    $data = ['mode' => 'draft', 'token' => fake()->uuid(), 'revision' => 0, 'account' => $account->id, 'to' => 'test@example.org', 'bcc' => 'blind@example.org', 'subject' => 'Meeting', 'body' => '<script>', 'timezone' => 'Asia/Colombo'];
    $this->postJson(route('compose'), $data + ['files' => [UploadedFile::fake()->createWithContent('notes.txt', 'a simple note')]])->assertOk()->assertJsonPath('revision', 1);
    $data = array_replace($data, ['mode' => 'later', 'when' => '2026-12-14T08:00', 'revision' => 1]);
    $this->postJson(route('compose'), $data)->assertOk();
    $this->postJson(route('compose'), $data)->assertConflict();
    $this->assertDatabaseHas('outbox_messages', ['send_at' => '2026-12-14 02:30:00', 'status' => 'scheduled']);
    $message = OutboxMessage::sole();
    $email = app(MailContent::class)->build($message);
    expect($email->getFrom()[0]->getAddress())->toBe($account->email);
    expect($email->getHtmlBody())->toContain('&lt;script&gt;');
    expect($email->toString())->not->toContain('blind@example.org');
    $this->get(route('attachment', [$message->id, 0]))->assertDownload('notes.txt');
    auth()->logout();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseCount('send_attempts', 0);
    $this->travelTo('2026-12-14 02:30:00');
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseCount('send_attempts', 1);
    $this->assertDatabaseHas('outbox_messages', ['status' => 'simulated']);
});
it('rejects skipped and ambiguous times', function (string $time): void {
    LocalTime::utc($time, 'America/New_York');
})->with(['2026-03-08T02:30', '2026-11-01T01:30'])->throws(ValidationException::class);
it('prevents cross-account edits and cancels before claim', function (): void {
    $this->freezeTime();
    $message = OutboxMessage::factory()->create()->refresh();
    $url = route('transition', $message->id);
    $this->actingAs(User::factory()->create())->patch($url, ['action' => 'cancel', 'revision' => 1])->assertSessionHasErrors('status');
    app(Outbox::class)->enqueue();
    $this->actingAs(User::find($message->account->user_id))->patch($url, ['action' => 'cancel', 'revision' => 2])->assertSessionHasNoErrors();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('outbox_messages', ['status' => 'cancelled']);
    $this->assertDatabaseCount('send_attempts', 0);
});
it('backs off only for known pre-acceptance failures', function (string $outcome, string $expected): void {
    $this->freezeTime();
    OutboxMessage::factory()->create();
    $gateway = Mockery::mock(SmtpGateway::class);
    $gateway->shouldReceive('submit')->once()->andReturn($outcome);
    $this->instance(SmtpGateway::class, $gateway);
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('outbox_messages', ['status' => $expected, 'attempts' => 1]);
})->with([['temporary', 'scheduled'], ['uncertain', 'uncertain'], ['submitted', 'submitted'], ['rejected', 'failed']]);
it('holds stale sends and interrupted submissions and respects the cron lock', function (): void {
    $this->freezeTime();
    OutboxMessage::factory()->create(['send_at' => now()->subHour()]);
    OutboxMessage::factory()->create(['status' => 'processing', 'updated_at' => now()->subMinutes(6)]);
    $lock = Cache::lock('workspace:tick', 120);
    $lock->get();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseCount('scheduler_health', 0);
    $lock->release();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('outbox_messages', ['status' => 'review']);
    $this->assertDatabaseHas('outbox_messages', ['status' => 'uncertain']);
    $this->assertDatabaseCount('send_attempts', 0);
});
it('shares quota across mailboxes at the same provider', function (): void {
    $this->freezeTime();
    config(['workspace.provider_limit' => 1]);
    OutboxMessage::factory()->count(2)->create();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseCount('send_attempts',1);
    $this->assertDatabaseHas('outbox_messages',['status' => 'scheduled', 'attempts' => 0]);
});
