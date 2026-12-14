<?php

namespace App\Http\Controllers;

use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AccountController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $id = $request->integer('id');
        $account = $id ? MailAccount::where('user_id', $request->user()->id)->findOrFail($id) : new MailAccount;
        $fields = $request->validate([
            'email' => ['required', 'email', 'max:254', Rule::unique('mail_accounts')->where('user_id', $request->user()->id)->ignore($account), Rule::when((bool) $id, Rule::in([$account->email]))],
            'name' => ['required', 'string', 'max:100', 'not_regex:/[\r\n]/'],
            'password' => [$id ? 'nullable' : 'required', 'string', 'max:512', 'not_regex:/[\r\n\x00]/'],
            'smtp_host' => ['required', Rule::in(config('workspace.hosts'))],
            'smtp_port' => ['required', 'integer', 'in:465,587'],
            'imap_host' => ['nullable', Rule::in(config('workspace.hosts'))],
            'enabled' => ['required', 'boolean'], 'ai_allowed' => ['boolean'],
            'signature' => ['nullable', 'string', 'max:2000'], 'hourly_limit' => ['required', 'integer', 'between:1,500'],
            'start_hour' => ['required', 'integer', 'between:0,23'], 'end_hour' => ['required', 'integer', 'gt:start_hour', 'max:24'],
        ]);
        if (empty($fields['password'])) {
            unset($fields['password']);
            if ($fields['smtp_host'] !== $account->smtp_host || ($fields['imap_host'] ?? null) !== $account->imap_host) {
                return back()->withErrors(['password' => 'Re-enter credentials to change servers.']);
            }
        }
        $account->user_id = $request->user()->id;
        $account->fill($fields);
        if ($account->isDirty(['password', 'smtp_host', 'smtp_port', 'imap_host'])) {
            $account->tested_at = null;
        }
        $account->save();

        return back();
    }

    public function test(Request $request, int $id, SmtpGateway $gateway): RedirectResponse
    {
        $account = MailAccount::where('user_id', $request->user()->id)->findOrFail($id);
        $passed = $gateway->test($account);
        $account->tested_at = $passed ? now() : null;
        $account->save();

        return $passed ? back() : back()->withErrors(['account' => 'SMTP login failed. Check TLS, port, app password and hosting access.']);
    }
}
