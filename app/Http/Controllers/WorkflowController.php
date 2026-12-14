<?php

namespace App\Http\Controllers;

use App\Workflows\Graph;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkflowController extends Controller
{
    public function store(Request $request, Graph $schema): RedirectResponse
    {
        $data = $request->validate(['id' => ['nullable', 'integer'], 'name' => ['required', 'string', 'max:80'], 'graph' => ['required', 'json', 'max:20000'], 'publish' => ['required', 'boolean']]);
        $graph = json_decode($data['graph'], true);
        abort_unless(is_array($graph), 422);
        $schema->validate($graph);
        DB::transaction(function () use ($request, $data): void {
            $values = ['user_id' => $request->user()->id, 'name' => $data['name'], 'draft' => $data['graph']];
            $id = $request->integer('id');
            if ($id) {
                DB::table('workflows')->where('user_id', $values['user_id'])->where('id', $id)->lockForUpdate()->firstOrFail();
                DB::table('workflows')->where('id', $id)->update($values);
            } else {
                $id = DB::table('workflows')->insertGetId($values);
            }
            if ($data['publish']) {
                $version = DB::table('workflow_versions')->insertGetId(['workflow_id' => $id, 'graph' => $data['graph']]);
                DB::table('workflows')->where('id', $id)->update(['published' => $version, 'enabled' => true]);
            }
        });

        return back();
    }

    public function run(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['action' => ['required', 'in:test,run,pause,resume'], 'token' => ['required', 'uuid']]);
        DB::transaction(function () use ($request, $id, $data): void {
            $query = DB::table('workflows')->where('user_id', $request->user()->id)->where('id', $id);
            $flow = $query->lockForUpdate()->firstOrFail();
            if (in_array($data['action'], ['pause', 'resume'], true)) {
                $query->update(['enabled' => $data['action'] === 'resume']);
                if ($data['action'] === 'resume') {
                    DB::table('workflow_runs')->whereIn('workflow_version_id', DB::table('workflow_versions')->select('id')->where('workflow_id', $id))->where('status', 'paused')->update(['status' => 'ready']);
                }

                return;
            }
            $dry = $data['action'] === 'test';
            abort_unless($dry || ($flow->enabled && $flow->published), 409);
            if (DB::table('workflow_runs')->where('token', $data['token'])->exists()) {
                return;
            }
            $version = $dry ? DB::table('workflow_versions')->insertGetId(['workflow_id' => $id, 'graph' => $flow->draft]) : $flow->published;
            DB::table('workflow_runs')->insert(['workflow_version_id' => $version, 'token' => $data['token'], 'status' => 'ready', 'dry' => $dry, 'history' => '[]', 'due' => now(), 'created_at' => now(), 'updated_at' => now()]);
        });

        return back();
    }

    public function decide(Request $request, int $id, Graph $schema): RedirectResponse
    {
        $action = $request->validate(['action' => ['required', 'in:approve,reject']])['action'];
        DB::transaction(function () use ($id, $schema, $request, $action): void {
            $approval = DB::table('approval_requests')->find($id);
            abort_unless($approval, 404);
            $run = DB::table('workflow_runs')->where('id', $approval->workflow_run_id)->lockForUpdate()->firstOrFail();
            $version = DB::table('workflow_versions')->find($run->workflow_version_id);
            DB::table('workflows')->where('user_id', $request->user()->id)->where('id', $version->workflow_id)->firstOrFail();
            $valid = $approval->status === 'pending' && $run->status === 'waiting' && $approval->step === $run->step && $approval->expires_at > now()->toDateTimeString() && hash_equals($approval->digest, $schema->digest($run, json_decode($version->graph, true)));
            abort_unless($valid, 409, 'Approval expired or changed.');
            $history = json_decode($run->history, true);
            $history[$run->step]['status'] = $action;
            DB::table('approval_requests')->where('id', $id)->update(['status' => $action]);
            DB::table('workflow_runs')->where('id', $run->id)->update(['status' => $action === 'approve' ? 'ready' : 'rejected', 'step' => $run->step + 1, 'history' => json_encode($history), 'due' => now(), 'updated_at' => now()]);
        });

        return back();
    }
}
