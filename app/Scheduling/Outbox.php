<?php

namespace App\Scheduling;

use App\Jobs\SubmitMessage;
use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;

class Outbox
{
    public function enqueue(): void
    {
        $expired = now()->subMinutes(5);
        DB::table('send_attempts')->where('outcome', 'processing')->where('created_at', '<', $expired)->update(['outcome' => 'uncertain', 'updated_at' => now()]);
        OutboxMessage::where('status', 'processing')->where('updated_at', '<', $expired)->update(['status' => 'uncertain', 'detail' => 'Worker stopped mid-send. Check provider records before creating a new message.']);
        OutboxMessage::where('status', 'queued')->where('updated_at', '<', $expired)->update(['status' => 'scheduled']);
        $due = OutboxMessage::where('status', 'scheduled')->where('available_at', '<=', now())->orderBy('available_at')->orderBy('id')->limit(20)->pluck('id');
        foreach ($due as $id) {
            DB::transaction(function () use ($id): void {
                $message = OutboxMessage::lockForUpdate()->find($id);
                if (! $message || $message->status !== 'scheduled' || $message->available_at->isFuture()) {
                    return;
                }
                $message->status = 'queued';
                $message->revision++;
                $message->save();
                Queue::connection('database')->push(new SubmitMessage($id, $message->revision), '', 'workspace');
            });
        }
    }

    /** @return array{OutboxMessage,int}|null */
    public function claim(int $id, int $revision): ?array
    {
        return DB::transaction(function () use ($id, $revision): ?array {
            DB::table('scheduler_health')->where('id', 1)->lockForUpdate()->first();
            $message = OutboxMessage::lockForUpdate()->find($id);
            if (! $message || $message->status !== 'queued' || $message->revision !== $revision || $message->available_at->isFuture()) {
                return null;
            }
            $account = MailAccount::lockForUpdate()->findOrFail($message->mail_account_id);
            $message->setRelation('account', $account);
            $addresses = array_map('strtolower', array_merge(...array_values($message->recipients)));
            $hold = match (true) {
                ! $account->enabled => 'Mailbox disabled.',
                ! $message->sandbox && (! SmtpGateway::active() || ! $account->tested_at) => 'Verify the connection and live mail settings.',
                DB::table('suppressions')->where('user_id', $account->user_id)->whereIn('email', $addresses)->exists() => 'A recipient is suppressed.',
                $message->send_at->lt(now()->subMinutes(config('workspace.late_minutes'))) => 'Missed send window. Review and reschedule.',
                default => null
            };
            if ($hold) {
                $message->status = 'review';
                $message->detail = $hold;
                $message->save();

                return null;
            }
            $hour = now()->setTimezone('Asia/Colombo')->hour;
            $usage = DB::table('send_attempts')->where('created_at', '>', now()->subHour());
            $cost = count($addresses);
            if ($hour < $account->start_hour || $hour >= $account->end_hour ||
                (clone $usage)->where('account_id', $account->id)->sum('cost') + $cost > $account->hourly_limit ||
                (clone $usage)->where('provider', $account->smtp_host)->sum('cost') + $cost > config('workspace.provider_limit')) {
                $message->status = 'scheduled';
                $message->available_at = now()->addMinute();
                $message->detail = 'Waiting for sending window or hourly quota.';
                $message->save();

                return null;
            }
            $message->status = 'processing';
            $message->attempts++;
            $message->save();
            $attempt = DB::table('send_attempts')->insertGetId(['outbox_message_id' => $message->id, 'account_id' => $account->id, 'provider' => $account->smtp_host, 'cost' => $cost, 'outcome' => 'processing', 'created_at' => now(), 'updated_at' => now()]);

            return [$message, $attempt];
        }, 3);
    }

    public function finish(OutboxMessage $message, int $attempt, string $result): void
    {
        DB::transaction(function () use ($message, $attempt, $result): void {
            $retry = in_array($result, ['temporary', 'offline'], true) && $message->attempts < 3;
            $status = match ($result) {
                'submitted','simulated','uncertain' => $result,
                'blocked' => 'review',
                default => $retry ? 'scheduled' : 'failed'
            };
            $reason = match ($result) {
                'uncertain' => 'Acceptance unknown. Check the provider before sending again.',
                'temporary' => 'Temporary SMTP refusal.',
                'offline' => 'Connection or authentication failed before submission.',
                'rejected' => 'Provider rejected the message. Check recipients and account.',
                'invalid' => 'Check the message and private attachments.',
                'blocked' => 'Sending is disabled.',
                default => null
            };
            DB::table('send_attempts')->where('id', $attempt)->update(['outcome' => $result, 'updated_at' => now()]);
            OutboxMessage::whereKey($message->id)->where('revision', $message->revision)->where('status', 'processing')->update([
                'status' => $status, 'detail' => $reason, 'available_at' => $retry ? now()->addMinutes($message->attempts === 1 ? 2 : 10) : null,
            ]);
        });
    }
}
