<?php

namespace App\Mail;

use App\Models\MailAccount;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class InboxSync
{
    public function __construct(private InternetMessage $parser) {}

    public function run(MailAccount $account, ImapConnection $connection): bool
    {
        $lock = Cache::lock('sync:'.$account->id, 40);
        if (! $lock->get()) {
            return false;
        }
        try {
            $account->refresh();
            $validity = $connection->open($account);
            if ($account->uid_validity !== $validity) {
                $account->uid_validity = $validity;
                $account->cursor = 0;
                $account->save();
            }
            foreach ($connection->next($account->cursor) as $uid) {
                $h = $this->parser->headers($connection->fetch($uid, true));
                $from = $h['from'] ?? '';
                $sender = $this->parser->addresses($from)[0] ?? 'Unknown';
                $date = strtotime($h['date'] ?? '') ?: time();
                $id = fn (string $key): ?string => preg_match('/<([^<>\s@]+@[^<>\s@]+)>/', $h[$key] ?? '', $m) && strlen($m[1]) <= 250 ? $m[1] : null;
                DB::table('messages')->insertOrIgnore(['mail_account_id' => $account->id, 'uid' => $uid, 'validity' => $validity, 'sender' => $sender,
                    'sender_name' => mb_substr(trim(explode('<', $from)[0], " \t\""), 0, 200) ?: $sender, 'subject' => mb_substr($h['subject'] ?? '(No subject)', 0, 250),
                    'message_id' => $id('message-id'), 'reply_id' => $id('in-reply-to'), 'recipients' => implode(', ', array_slice($this->parser->addresses(($h['to'] ?? '').', '.($h['cc'] ?? '')), 0, 20)),
                    'received_at' => gmdate('Y-m-d H:i:s', max(0, min(time() + 86400, $date)))]);
                $account->cursor = $uid;
                $account->save();
            }
            $account->synced_at = now();
            $account->sync_error = null;
            $account->save();

            return true;
        } catch (Throwable) {
            $account->sync_error = 'IMAP sync incomplete. Check credentials, TLS on port 993 and mailbox size.';
            $account->save();

            return false;
        } finally {
            $lock->release();
        }
    }
}
