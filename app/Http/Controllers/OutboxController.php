<?php

namespace App\Http\Controllers;

use App\Http\Requests\ComposeRequest;
use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use App\Scheduling\LocalTime;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OutboxController extends Controller
{
    public function store(ComposeRequest $request): JsonResponse
    {
        $data = $request->validated();
        $account = MailAccount::where('user_id', $request->user()->id)->where('enabled', true)->findOrFail($data['account']);
        $draft = $data['mode'] === 'draft';
        $sendAt = $draft ? null : LocalTime::future($data['mode'] === 'later' ? $data['when'] : null, $data['timezone']);
        $recipients = $request->addresses();
        if (! $draft && DB::table('suppressions')->where('user_id', $request->user()->id)->whereIn('email', array_map('strtolower', array_merge(...array_values($recipients))))->exists()) {
            throw ValidationException::withMessages(['to' => 'A recipient is suppressed.']);
        }
        $reply = empty($data['reply']) ? null : DB::table('messages')->where('mail_account_id', $account->id)->where('id', $data['reply'])->firstOrFail();
        $message = DB::transaction(function () use ($account, $request, $data, $draft, $sendAt, $recipients, $reply): OutboxMessage {
            $message = OutboxMessage::owned($request->user()->id)->where('token', $data['token'])->lockForUpdate()->first() ?? new OutboxMessage;
            abort_if(($message->revision ?? 0) !== (int) $data['revision'] || ($message->exists && (! in_array($message->status, $draft ? ['draft'] : ['draft', 'scheduled', 'queued', 'paused', 'review'], true) || $message->campaign_id)), 409, 'Message changed. Refresh and check Scheduled.');
            $files = $request->boolean('clear_files') ? [] : ($message->attachments ?? []);
            abort_if(count($files) + count($request->file('files', [])) > 4, 422, 'Limit of four attachments.');
            foreach ($request->file('files', []) as $file) {
                $path = $file->store('mail/'.$account->user_id, 'local');
                abort_unless($path, 500);
                $files[] = ['path' => $path, 'name' => preg_replace('/[^a-zA-Z0-9._ -]/', '_', $file->getClientOriginalName()), 'mime' => $file->getMimeType()];
            }
            if ($message->reply_id && $message->mail_account_id !== $account->id) {
                throw ValidationException::withMessages(['account' => 'Keep replies in the original mailbox.']);
            }
            $message->mail_account_id = $account->id;
            $message->token = $data['token'];
            $message->revision = (int) $data['revision'] + 1;
            $message->recipients = $recipients;
            $message->attachments = $files;
            $message->subject = $data['subject'] ?? null;
            $message->body = $data['body'] ?? null;
            if ($reply) {
                $message->reply_id = $reply->message_id;
            }
            $message->timezone = $data['timezone'];
            $message->send_at = $sendAt;
            $message->available_at = $sendAt;
            $message->status = $draft ? 'draft' : 'scheduled';
            $message->sandbox = ! SmtpGateway::active();
            $message->detail = null;
            $message->save();

            return $message;
        });

        return response()->json(['revision' => $message->revision, 'status' => $message->status, 'files' => array_column($message->attachments, 'name')]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['action' => ['required', 'in:pause,cancel,resume,retry'], 'revision' => ['required', 'integer']]);
        $allowed = match ($data['action']) {
            'pause' => ['scheduled', 'queued'],'cancel' => ['draft', 'paused', 'review', 'scheduled', 'queued', 'failed'],
            'resume' => ['paused'],'retry' => ['failed']
        };
        $values = ['status' => match ($data['action']) {
            'pause' => 'paused','cancel' => 'cancelled',default => 'scheduled'
        }, 'revision' => DB::raw('revision + 1')];
        if ($data['action'] === 'retry') {
            $values += ['send_at' => now(), 'available_at' => now(), 'detail' => null];
        }
        $changed = OutboxMessage::owned($request->user()->id)->whereKey($id)->where('revision', $data['revision'])->whereIn('status', $allowed)->update($values);

        return $changed ? back() : back()->withErrors(['status' => 'The message changed or is already claimed. Refresh to check its state.']);
    }

    public function download(Request $request, int $id, int $index): StreamedResponse
    {
        $file = OutboxMessage::owned($request->user()->id)->findOrFail($id)->attachments[$index] ?? null;
        abort_unless($file, 404);

        return Storage::disk('local')->download($file['path'],$file['name'],['X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, no-store']);
    }
}
