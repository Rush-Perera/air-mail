<?php

namespace App\Http\Controllers;

use App\Campaigns\RecipientList;
use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use App\Scheduling\LocalTime;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CampaignController extends Controller
{
    private function prepare(Request $request, RecipientList $parser): array
    {
        $data = $request->validate(['account' => ['required', 'integer'], 'name' => ['required', 'string', 'max:100'], 'file' => ['required', 'file', 'max:2048', 'extensions:csv,eml,zip'], 'column' => ['nullable', 'string', 'max:60'], 'subject' => ['nullable', 'string', 'max:250'], 'body' => ['nullable', 'string', 'max:10000'], 'when' => ['required', 'date_format:Y-m-d\TH:i'], 'timezone' => ['required', 'timezone:all']]);
        $user = $request->user()->id;
        $account = MailAccount::where('user_id', $user)->where('enabled', true)->findOrFail($data['account']);
        $time = LocalTime::future($data['when'], $data['timezone']);
        try {
            $rows = $parser->read($data['file'], $data['column'] ?? 'email', $data['subject'] ?? '', $data['body'] ?? '');
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Throwable) {
            throw ValidationException::withMessages(['file' => 'Malformed message or missing ZIP support.']);
        }
        if (DB::table('suppressions')->where('user_id', $user)->whereIn('email', array_column($rows, 'email'))->exists()) {
            throw ValidationException::withMessages(['file' => 'Remove suppressed addresses before scheduling.']);
        }
        $fingerprint = hash('sha256', json_encode(collect($rows)->sortBy('email')->values()));
        $proof = hash_hmac('sha256', json_encode([$fingerprint, $account->id, $account->signature, $time, $data['timezone'], SmtpGateway::active()]), config('app.key'));

        return compact('account', 'time', 'rows', 'fingerprint', 'proof');
    }

    public function preview(Request $request, RecipientList $parser): JsonResponse
    {
        $preview = $this->prepare($request, $parser);

        return response()->json(['rows' => $preview['rows'], 'proof' => $preview['proof'], 'signature' => $preview['account']->signature]);
    }

    public function store(Request $request, RecipientList $parser): JsonResponse
    {
        $preview = $this->prepare($request, $parser);
        abort_unless(hash_equals($preview['proof'], $request->string('proof')->toString()), 409, 'Preview the changed batch again.');
        DB::transaction(function () use ($preview, $request): void {
            $campaign = ['user_id' => $request->user()->id, 'fingerprint' => $preview['fingerprint']];
            if (DB::table('campaigns')->where($campaign)->exists()) {
                throw ValidationException::withMessages(['file' => 'This batch has already been imported.']);
            }
            $id = DB::table('campaigns')->insertGetId($campaign + ['name' => $request->input('name'), 'created_at' => now(), 'updated_at' => now()]);
            foreach ($preview['rows'] as $row) {
                OutboxMessage::forceCreate(['campaign_id' => $id, 'token' => Str::uuid()->toString(), 'mail_account_id' => $preview['account']->id, 'subject' => $row['subject'], 'body' => $row['body'], 'recipients' => ['to' => [$row['email']], 'cc' => [], 'bcc' => []], 'available_at' => $preview['time'], 'send_at' => $preview['time'], 'timezone' => $request->input('timezone'), 'status' => 'scheduled', 'sandbox' => ! SmtpGateway::active()]);
            }
        });

        return response()->json(['count' => count($preview['rows'])]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $action = $request->validate(['action' => ['required', 'in:pause,resume,cancel']])['action'];
        $states = match ($action) {
            'pause' => ['queued', 'scheduled'],'resume' => ['paused'],default => ['queued', 'scheduled', 'paused', 'review', 'failed']
        };
        OutboxMessage::owned($request->user()->id)->where('campaign_id', $id)->whereIn('status', $states)->update(['revision' => DB::raw('revision+1'), 'status' => match ($action) {
            'pause' => 'paused','resume' => 'scheduled',default => 'cancelled'
        }]);

        return back();
    }

    public function suppress(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:254']]);
        DB::table('suppressions')->insertOrIgnore(['user_id' => $request->user()->id, 'email' => strtolower($data['email'])]);

        return back();
    }

    public function export(Request $request, int $id): StreamedResponse
    {
        $rows = OutboxMessage::owned($request->user()->id)->where('campaign_id', $id)->get();
        abort_if($rows->isEmpty(), 404);

        return response()->streamDownload(function () use ($rows): void {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['recipient', 'status', 'attempts', 'scheduled UTC'], escape: '');
            foreach ($rows as $row) {
                $email = $row->recipients['to'][0];
                fputcsv($file, [preg_match('/^[=+@-]/', $email) ? "'".$email : $email, $row->status, $row->attempts, $row->send_at], escape: '');
            }
        }, 'results.csv');
    }
}
