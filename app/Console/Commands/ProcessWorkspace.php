<?php

namespace App\Console\Commands;

use App\AI\AgentRunner;
use App\Mail\ImapConnection;
use App\Mail\InboxSync;
use App\Models\MailAccount;
use App\Scheduling\Outbox;
use App\Workflows\Runner;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;

#[Signature('workspace:tick')]
#[Description('Process a bounded slice of the private workspace queue')]
class ProcessWorkspace extends Command
{
    public function handle(Outbox $outbox): int
    {
        $lock = Cache::lock('workspace:tick', 120);
        if (! $lock->get()) {
            return self::SUCCESS;
        }
        try {
            $deadline = microtime(true) + 20;
            DB::table('scheduler_health')->updateOrInsert(['id' => 1], ['last_run' => now()]);
            $outbox->enqueue();
            $queue = Queue::connection('database');
            for ($i = 0; $i < 20 && microtime(true) < $deadline; $i++) {
                $job = $queue->pop('workspace');
                if (! $job) {
                    break;
                }
                $job->fire();
            }
            app(Runner::class)->tick($deadline);
            if (microtime(true) < $deadline) {
                $account = MailAccount::where('enabled', true)->whereNotNull('imap_host')->where(fn ($q) => $q->whereNull('synced_at')->orWhere('synced_at', '<', now()->subMinutes(3)))->orderBy('updated_at')->first();
                if ($account) {
                    app(InboxSync::class)->run($account, new ImapConnection);
                }
            }
            if (microtime(true) < $deadline) {
                app(AgentRunner::class)->tick();
            }
            DB::table('scheduler_health')->where('id', 1)->update(['last_success' => now()]);

            return self::SUCCESS;
        } finally {
            $lock->release();
        }
    }
}
