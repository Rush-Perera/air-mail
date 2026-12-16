<?php

namespace App\Http\Controllers;

use App\Mail\ImapConnection;
use App\Mail\InboxSync;
use App\Mail\MessagePreview;
use App\Models\MailAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class MessageController extends Controller
{
    public function sync(Request $request, int $id, InboxSync $sync, ImapConnection $connection): RedirectResponse
    {
        $account = MailAccount::where('user_id', $request->user()->id)->where('enabled', true)->findOrFail($id);

        return $sync->run($account, $connection) ? back() : back()->withErrors(['sync' => $account->sync_error ?? 'Sync in progress.']);
    }

    public function update(Request $request, int $id, ImapConnection $connection, MessagePreview $parser): RedirectResponse|JsonResponse
    {
        $action = $request->validate(['action' => ['required', 'in:preview,seen,read,unread,star,inbox,archive,trash']])['action'];
        $query = DB::table('messages')->whereIn('mail_account_id', MailAccount::where('user_id', $request->user()->id)->select('id'))->where('id', $id);
        $item = $query->firstOrFail();
        $changes = match ($action) {
            'preview' => [], 'seen','read','unread' => ['unread' => $action === 'unread'],'star' => ['starred' => ! $item->starred],default => ['folder' => $action]
        };
        $preview = null;
        $rich = $action === 'preview' && $request->boolean('rich');
        if ($rich || (in_array($action, ['preview', 'read'], true) && $item->body === null)) {
            $key = "message-preview:v1:{$item->mail_account_id}:{$item->validity}:{$item->uid}:{$id}";
            try {
                $cached = $rich ? Cache::get($key) : null;
                $preview = is_string($cached) ? decrypt($cached) : null;
            } catch (Throwable) {
                // A cache miss or key change should never make mail unreadable.
            }
            if (! is_array($preview)) {
                try {
                    $account = MailAccount::findOrFail($item->mail_account_id);
                    if ($connection->open($account) !== (int) $item->validity) {
                        throw ValidationException::withMessages(['sync' => 'Mailbox changed. Refresh this account.']);
                    }
                    $preview = $parser->extract($connection->fetch($item->uid, false));
                } catch (ValidationException $error) {
                    throw $error;
                } catch (Throwable) {
                    throw ValidationException::withMessages(['sync' => 'Could not load the original email. Check the mailbox connection and 4 MB message limit.']);
                }
                if (strlen($preview['body']) + strlen($preview['html'] ?? '') + array_sum(array_map('strlen', $preview['images'])) < 350000) {
                    try {
                        Cache::put($key, encrypt($preview), now()->addMinutes(30));
                    } catch (Throwable) {
                        // Display the fetched message even if temporary storage is unavailable.
                    }
                }
            }
            if ($item->body !== $preview['body']) {
                $changes['body'] = $preview['body'];
            }
        }
        if ($changes) {
            $query->update($changes);
        }
        if ($action === 'seen' && $request->expectsJson()) {
            return response()->json(['unread' => false]);
        }
        if ($action === 'preview') {
            return response()->json($rich ? $preview : ['body' => $changes['body'] ?? $item->body])->header('Cache-Control', 'private, no-store');
        }

        return back();
    }
}
