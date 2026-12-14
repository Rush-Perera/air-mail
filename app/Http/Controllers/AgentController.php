<?php

namespace App\Http\Controllers;

use App\Models\MailAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AgentController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['account' => ['required', 'integer'], 'name' => ['required', 'string', 'max:60'], 'objective' => ['required', 'string', 'max:400'], 'tool' => ['required', 'in:summarize,classify,draft']]);
        $account = MailAccount::where('user_id', $request->user()->id)->findOrFail($data['account']);
        DB::table('agents')->insert(['mail_account_id' => $account->id, 'name' => $data['name'], 'objective' => $data['objective'], 'tool' => $data['tool']]);

        return back();
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['action' => ['required', 'in:run,disable,clear'], 'consent' => ['required_if:action,run', 'accepted_if:action,run'], 'message' => ['required_if:action,run', 'integer'], 'token' => ['required_if:action,run', 'uuid']]);
        $agent = DB::table('agents')->whereIn('mail_account_id', MailAccount::where('user_id', $request->user()->id)->select('id'))->where('id', $id)->firstOrFail();
        if ($data['action'] === 'disable') {
            DB::table('agents')->where('id', $id)->update(['enabled' => false]);
        } elseif ($data['action'] === 'clear') {
            DB::table('agent_runs')->where('agent_id', $id)->update(['result' => null, 'status' => 'cleared']);
        } else {
            abort_unless($agent->enabled && config('workspace.ai'), 403);
            DB::table('messages')->where('mail_account_id', $agent->mail_account_id)->where('id', $data['message'])->whereNotNull('body')->firstOrFail();
            DB::table('agent_runs')->insertOrIgnore(['agent_id' => $id, 'message_id' => $data['message'], 'token' => $data['token'], 'status' => 'pending', 'created_at' => now(), 'updated_at' => now()]);
        }

        return back();
    }
}
