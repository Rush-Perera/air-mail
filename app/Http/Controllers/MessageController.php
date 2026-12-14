<?php

namespace App\Http\Controllers;

use App\Mail\ImapConnection;
use App\Mail\InboxSync;
use App\Mail\InternetMessage;
use App\Models\MailAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class MessageController extends Controller
{
    public function sync(Request $request, int $id, InboxSync $sync, ImapConnection $connection): RedirectResponse
    {
        $account = MailAccount::where('user_id', $request->user()->id)->where('enabled', true)->findOrFail($id);

        return $sync->run($account, $connection) ? back() : back()->withErrors(['sync' => $account->sync_error ?? 'Sync in progress.']);
    }

    public function update(Request $request, int $id, ImapConnection $connection, InternetMessage $parser): RedirectResponse
    {
        $action = $request->validate(['action' => ['required', 'in:read,unread,star,inbox,archive,trash']])['action'];
        $query = DB::table('messages')->whereIn('mail_account_id', MailAccount::where('user_id', $request->user()->id)->select('id'))->where('id', $id);
        $item = $query->firstOrFail();
        $changes = match ($action) {
            'read','unread' => ['unread' => $action === 'unread'],'star' => ['starred' => ! $item->starred],default => ['folder' => $action]
        };
        if ($action === 'read' && $item->body === null) {
            try {
                $account = MailAccount::findOrFail($item->mail_account_id);
                if ($connection->open($account) !== $item->validity) {
                    return back()->withErrors(['sync' => 'Mailbox changed. Refresh this account.']);
                }
                $changes['body'] = $parser->text($connection->fetch($item->uid, false)) ?: 'No supported text part.';
            } catch (Throwable) {
                return back()->withErrors(['sync' => 'Could not load this message. Check the connection and 4 MB size limit.']);
            }
        }
        $query->update($changes);

        return back();
    }
}
