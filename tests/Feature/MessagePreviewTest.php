<?php

use App\Mail\ImapConnection;
use App\Mail\MessagePreview;
use App\Models\MailAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);

it('keeps the plain alternative and resolves related inline images without displaying attachments', function (): void {
    $pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA3cAAAAASUVORK5CYII=';
    $raw = implode("\r\n", [
        'Content-Type: multipart/related; boundary="outer"', '',
        '--outer', 'Content-Type: text/html', 'Content-Disposition: attachment', '', '<p>Not the body</p>',
        '--outer', 'Content-Type: multipart/alternative; boundary=inner', '',
        '--inner', 'Content-Type: text/plain', '', 'Readable text',
        '--inner', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: quoted-printable', '',
        '<h1>Welcome</h1><img src=3D"cid:logo">', '--inner--',
        '--outer', 'Content-Type: image/png', 'Content-ID: <logo>', 'Content-Transfer-Encoding: base64', '', $pixel,
        '--outer', 'Content-Type: image/png', 'Content-ID: <fake>', '', '<html>invalid</html>',
        '--outer--', '',
    ]);
    $result = app(MessagePreview::class)->extract($raw);
    expect($result['body'])->toBe('Readable text')
        ->and($result['html'])->toBe('<h1>Welcome</h1><img src="cid:logo">')
        ->and($result['images'])->toBe(['logo' => 'data:image/png;base64,'.$pixel]);
});

it('keeps CSS out of text snippets and decodes non-UTF8 mail', function (): void {
    $html = "<style>p{color:red}</style><p>Caf\xe9 &amp; tea</p>";
    $result = app(MessagePreview::class)->extract("Content-Type: text/html; charset=iso-8859-1\r\nContent-Transfer-Encoding: base64\r\n\r\n".base64_encode($html));
    expect($result['body'])->toBe('Café & tea')
        ->and($result['html'])->toContain('Café');
    expect(app(MessagePreview::class)->extract("Content-Type: text/plain\r\n\r\nHello"))
        ->toBe(['body' => 'Hello', 'html' => null, 'images' => []]);
});

it('upgrades old cached text only on authorized preview without marking mail read', function (): void {
    $account = MailAccount::factory()->create(['uid_validity' => 5]);
    $id = DB::table('messages')->insertGetId([
        'mail_account_id' => $account->id, 'validity' => 5, 'uid' => 11,
        'sender' => 'sender@example.org', 'subject' => 'Newsletter', 'received_at' => now(),
        'body' => 'Old stripped text', 'unread' => true,
    ]);
    $connection = Mockery::mock(ImapConnection::class);
    $connection->shouldReceive('open')->once()->andReturn(5);
    $connection->shouldReceive('fetch')->once()->with(11, false)->andReturn("Content-Type: text/html\r\n\r\n<b>New</b>");
    $this->instance(ImapConnection::class, $connection);
    $url = route('markMail', $id);
    $request = ['action' => 'preview', 'rich' => true];
    $this->actingAs(User::factory()->create())->patchJson($url, $request)->assertNotFound();
    $this->actingAs(User::findOrFail($account->user_id));
    $this->patchJson($url, $request)->assertOk()->assertJsonPath('html', '<b>New</b>');
    $this->patchJson($url, $request)->assertOk()->assertJsonPath('body', 'New');
    $this->assertDatabaseHas('messages', ['id' => $id, 'body' => 'New', 'unread' => true]);
    $this->actingAs(User::factory()->create())->patchJson($url, $request)->assertNotFound();
});
