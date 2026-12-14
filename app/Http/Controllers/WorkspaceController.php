<?php

namespace App\Http\Controllers;

use App\Calendar\Occurrences;
use App\Mail\SmtpGateway;
use App\Models\MailAccount;
use App\Models\OutboxMessage;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user()->id;
        $accounts = MailAccount::where('user_id', $user)->get();
        $request->validate(['view' => ['nullable', 'in:inbox,starred,scheduled,drafts,sent,archive,trash,calendar,tasks,campaigns,agents,workflows,approvals,history,analytics,health,integrations,settings'], 'account' => ['nullable', 'integer'], 'q' => ['nullable', 'string', 'max:100'], 'filter' => ['nullable', 'string', 'max:20']]);
        $view = $request->query('view', 'inbox');
        $account = $request->integer('account');
        $term = mb_substr($request->string('q')->trim()->toString(), 0, 100);
        $outbox = OutboxMessage::owned($user)->when($account, fn ($q) => $q->where('mail_account_id', $account));
        $counts = (clone $outbox)->selectRaw('status,count(*) as total')->groupBy('status')->pluck('total', 'status');
        $props = ['accounts' => $accounts, 'view' => $view, 'account' => $account, 'q' => $term, 'counts' => $counts, 'live' => SmtpGateway::active(), 'hosts' => array_values(config('workspace.hosts'))];
        if (in_array($view, ['scheduled', 'sent', 'drafts', 'history'], true)) {
            $states = match ($view) {
                'drafts' => ['draft'],'sent' => ['submitted', 'simulated'],'scheduled' => ['scheduled', 'queued', 'processing', 'review', 'paused', 'failed', 'uncertain'],default => []
            };
            $rows = $outbox->when($states, fn ($q) => $q->whereIn('status', $states))->when($term, fn ($q) => $q->where('subject', 'like', '%'.$term.'%'))
                ->orderBy($view === 'scheduled' ? 'send_at' : 'updated_at', $view === 'scheduled' ? 'asc' : 'desc')->orderByDesc('id')->paginate(20);
            $props['rows'] = $rows->through(function (OutboxMessage $item): array {
                return [...$item->toArray(), 'attachments' => array_column($item->attachments ?? [], 'name'), 'local' => $item->send_at?->setTimezone($item->timezone)->format('Y-m-d\TH:i')];
            });
        }
        if (in_array($view, ['analytics', 'health'], true)) {
            $props['health'] = ['clock' => DB::table('scheduler_health')->first(), 'depth' => DB::table('jobs')->where('queue', 'workspace')->count(), 'overdue' => $outbox->whereIn('status', ['scheduled', 'queued'])->where('send_at', '<', now())->count(), 'cost' => DB::table('usage_records')->where('user_id', $user)->sum('micro_usd')];
        }
        $inbox = DB::table('messages as m')->join('mail_accounts as a', 'a.id', '=', 'm.mail_account_id')->where('a.user_id', $user)
            ->whereColumn('m.validity', 'a.uid_validity')->when($account, fn ($query) => $query->where('a.id', $account));
        $props['unread'] = (clone $inbox)->where('folder', 'inbox')->where('unread', true)->count();
        if (in_array($view, ['inbox', 'archive', 'trash', 'starred'], true)) {
            $filter = $request->string('filter')->toString();
            $rows = $inbox->select('m.*')->when($view === 'starred', fn ($query) => $query->where('starred', true), fn ($query) => $query->where('folder', $view))
                ->when($filter === 'unread', fn ($query) => $query->where('unread', true))
                ->when($term, fn ($query) => $query->where(fn ($q) => $q->where('subject', 'like', '%'.$term.'%')->orWhere('sender', 'like', '%'.$term.'%')->orWhere('body', 'like', '%'.$term.'%')))
                ->orderBy('received_at', $filter === 'oldest' ? 'asc' : 'desc')->orderByDesc('m.id')->paginate(20);
            $props['filter'] = $filter;
            $props['rows'] = $rows->through(function (object $item): object {
                $item->copies = $item->recipients;
                unset($item->recipients);

                return $item;
            });
        }
        if ($view === 'campaigns') {
            $props['campaigns'] = DB::table('campaigns as c')->join('outbox_messages as o', 'c.id', '=', 'o.campaign_id')->where('c.user_id', $user)->groupBy('c.id', 'c.name', 'o.status')->selectRaw('c.id,c.name,o.status,count(*) as total')->orderByDesc('c.id')->limit(100)->get();
            $props['suppressed'] = DB::table('suppressions')->where('user_id', $user)->pluck('email');
        }
        if (in_array($view, ['calendar', 'tasks'], true)) {
            $request->validate(['date' => ['nullable', 'date_format:Y-m-d']]);
            $date = CarbonImmutable::parse($request->query('date') ?: 'now', 'Asia/Colombo');
            $props['date'] = $date->toDateString();
            $start = $date->startOfMonth()->subDays(7);
            $end = $date->endOfMonth()->addDays(7);
            $events = DB::table('planner_items')->where('user_id', $user)->where('kind', $view)->where('starts_at', '<', $end->utc())
                ->where(fn ($q) => $q->where('repeat', '!=', 'none')->orWhere('starts_at', '>=', $start->utc()))->orderBy('starts_at')->limit(300)->get();
            $occurrences = new Occurrences;
            $props['items'] = $events->flatMap(fn (object $event) => $occurrences->between($event, $start, $end))->sortBy('display')->values();
        }
        $now = CarbonImmutable::now('UTC');
        $props['reminders'] = DB::table('planner_items')->where('user_id', $user)->where('done', false)->whereNotNull('remind')->where('starts_at', '<=', $now->addDay())->limit(200)->get()->flatMap(fn (object $event) => (new Occurrences)->between($event, $now->subMinutes(5), $now->addMinutes($event->remind + 1)))->take(4)->map(fn (array $event) => $event['title'].' · '.str_replace('T', ' ', $event['display']))->values();
        $props['provider'] = DB::table('ai_providers')->where('user_id', $user)->first(['enabled', 'model', 'daily_cents']);
        $props['agents'] = DB::table('agents')->whereIn('mail_account_id', $accounts->modelKeys())->get();
        if ($view === 'agents') {
            $props['agentRuns'] = DB::table('agent_runs as r')->join('messages as m', 'm.id', '=', 'r.message_id')->whereIn('r.agent_id', $props['agents']->pluck('id'))->latest('r.id')->limit(30)->get(['r.*', 'm.subject']);
        }
        $props['ai'] = config('workspace.ai');
        if (in_array($view, ['workflows', 'approvals', 'history', 'analytics'], true)) {
            $props['flows'] = DB::table('workflows')->where('user_id', $user)->get();
            $props['runs'] = DB::table('workflow_runs as r')->join('workflow_versions as v', 'r.workflow_version_id', '=', 'v.id')->join('workflows as w', 'v.workflow_id', '=', 'w.id')
                ->leftJoin('approval_requests as p', fn ($join) => $join->on('p.workflow_run_id', '=', 'r.id')->on('p.step','=','r.step'))
                ->where('w.user_id',$user)->when($view === 'approvals',fn ($query) => $query->where('r.status','waiting'))
                ->select('r.*','w.name','v.graph','p.id as approval','p.expires_at')->orderByDesc('r.id')->limit(50)->get();
        }

        return Inertia::render('dashboard',$props);
    }
}
