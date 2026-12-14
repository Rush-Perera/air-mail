<?php

namespace App\AI;

use App\Models\MailAccount;
use Illuminate\Support\Facades\DB;
use Throwable;

class AgentRunner
{
    public function __construct(private Provider $provider) {}

    public function tick(): void
    {
        DB::table('agent_runs')->where('status', 'running')->where('updated_at', '<', now()->subMinutes(3))->update(['status' => 'interrupted']);
        $run = DB::table('agent_runs')->where('status', 'pending')->orderBy('id')->first();
        if (! $run) {
            return;
        }
        $query = DB::table('agent_runs')->where('id', $run->id);
        if (! (clone $query)->where('status', 'pending')->update(['status' => 'running', 'updated_at' => now()])) {
            return;
        }
        try {
            $agent = DB::table('agents')->where('enabled', true)->where('id', $run->agent_id)->firstOrFail();
            $account = MailAccount::where('enabled', true)->where('ai_allowed', true)->findOrFail($agent->mail_account_id);
            DB::table('messages')->where('mail_account_id', $account->id)->where('id', $run->message_id)->firstOrFail();
            $result = $this->provider->suggest($account->user_id, $run->message_id, $agent->tool.' — '.$agent->objective);
            $changes = ['status' => 'complete', 'result' => $result['answer']];
        } catch (Throwable) {
            $changes = ['status' => 'failed'];
        }
        $query->where('status', 'running')->update($changes + ['updated_at' => now()]);
    }
}
