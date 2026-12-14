<?php

namespace App\Workflows;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class Runner
{
    public function __construct(private Graph $schema) {}

    public function tick(float $deadline): void
    {
        $ids = DB::table('workflow_runs')->whereIn('status', ['ready', 'waiting'])->where('due', '<=', now())->orderBy('due')->limit(15)->pluck('id');
        foreach ($ids as $id) {
            if (microtime(true) >= $deadline) {
                break;
            }
            DB::transaction(fn () => $this->step($id), 3);
        }
    }

    private function step(int $id): void
    {
        $query = DB::table('workflow_runs')->where('id', $id);
        $run = $query->lockForUpdate()->firstOrFail();
        if (! in_array($run->status, ['ready', 'waiting'], true) || $run->due > now()->toDateTimeString()) {
            return;
        }
        $version = DB::table('workflow_versions')->find($run->workflow_version_id);
        $flow = DB::table('workflows')->where('id', $version->workflow_id)->lockForUpdate()->firstOrFail();
        if (! $run->dry && ! $flow->enabled) {
            $query->update(['status' => 'paused']);

            return;
        }
        if ($run->status === 'waiting' || CarbonImmutable::parse($run->created_at)->lt(now()->subDays(7))) {
            DB::table('approval_requests')->where('workflow_run_id', $id)->where('status', 'pending')->update(['status' => 'expired']);
            $query->update(['status' => 'expired', 'updated_at' => now()]);

            return;
        }
        $graph = $this->schema->validate(json_decode($version->graph, true));
        $node = $graph[$run->step];
        $history = json_decode($run->history, true);
        $status = $node['next'] === null ? 'complete' : 'ready';
        $due = now();
        if (! $run->dry) {
            switch ($node['type']) {
                case 'task':
                    DB::table('planner_items')->insert(['user_id' => $flow->user_id, 'title' => $node['value'], 'kind' => 'tasks', 'timezone' => 'Asia/Colombo', 'starts_at' => now()->addDay(), 'repeat' => 'none', 'minutes' => 30, 'description' => 'Workflow run #'.$id]);
                    break;
                case 'delay':
                    $due = now()->addMinutes((int) $node['value']);
                    break;
                case 'approval':
                    $due = now()->addDay();
                    DB::table('approval_requests')->insert(['workflow_run_id' => $id, 'step' => $run->step, 'digest' => $this->schema->digest($run, $graph), 'status' => 'pending', 'expires_at' => $due]);
                    $status = 'waiting';
                    break;
            }
        }
        $history[] = ['type' => $node['type'], 'at' => now()->toIso8601String(), 'status' => $run->dry ? 'simulated' : ($status === 'waiting' ? 'waiting' : 'complete')];
        $query->update(['step' => $status === 'waiting' ? $run->step : $run->step + 1, 'status' => $status, 'due' => $due, 'updated_at' => now(), 'history' => json_encode($history)]);
    }
}
