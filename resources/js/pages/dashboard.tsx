import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import {
    Activity,
    Bot,
    Archive,
    ArrowRight,
    CalendarDays,
    ChartNoAxesCombined,
    CheckCheck,
    ChevronDown,
    Clock3,
    Command,
    FilePenLine,
    History,
    Inbox,
    LayoutList,
    LogOut,
    MailPlus,
    Menu,
    Moon,
    Network,
    PanelLeft,
    Plug,
    Plus,
    RefreshCw,
    Search,
    Send,
    Settings2,
    Star,
    Sun,
    Trash2,
    UsersRound,
    X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Brand } from '@/components/airmark';
import { AccountForm, Accounts, Health } from '@/components/mail/accounts';
import Composer from '@/components/mail/composer';
import { errorToast, go, Modal, time } from '@/components/mail/core';
import type { Context, Editor, Row } from '@/components/mail/core';
import Reader from '@/components/mail/reader';
import ThemePicker from '@/components/mail/theme-picker';
import { useAppearance } from '@/hooks/use-appearance';
import { logout, syncMail } from '@/routes';

const modules = [
    ['inbox', 'Inbox', Inbox],
    ['starred', 'Starred', Star],
    ['scheduled', 'Scheduled', Clock3],
    ['drafts', 'Drafts', FilePenLine],
    ['sent', 'Sent', Send],
    ['archive', 'Archive', Archive],
    ['trash', 'Trash', Trash2],
    ['calendar', 'Calendar', CalendarDays],
    ['tasks', 'Tasks', LayoutList],
    ['campaigns', 'Campaigns', UsersRound],
    ['agents', 'Agents', Bot],
    ['workflows', 'Workflows', Network],
    ['approvals', 'Approvals', CheckCheck],
    ['history', 'History', History],
    ['analytics', 'Analytics', ChartNoAxesCombined],
    ['health', 'Queue health', Activity],
    ['integrations', 'Integrations', Plug],
    ['settings', 'Settings', Settings2],
] as const;
const Agents = lazy(() => import('@/components/mail/agents'));
const Planner = lazy(() => import('@/components/mail/planner'));
const Campaigns = lazy(() => import('@/components/mail/campaigns'));
const Assistant = lazy(() => import('@/components/mail/assistant'));
const Flows = lazy(() => import('@/components/mail/flows'));

export default function Dashboard(context: Context) {
    const { accounts, account, view, counts, live } = context;
    const user = usePage().props.auth.user;
    const { updateAppearance, resolvedAppearance } = useAppearance();
    const [editor, write] = useState<Editor>();
    const [add, connect] = useState(false);
    const [nav, setNav] = useState(false);
    const [compact, collapse] = useState(false);
    const [palette, show] = useState(false);
    const [query, search] = useState('');
    const [assistant, ask] = useState<Row>();
    const [busy, setBusy] = useState(false);
    const label = modules.find((m) => m[0] === view)?.[1] ?? 'Inbox';
    const selected = accounts.find((a) => a.id === account);
    const syncing = selected ?? accounts.find((a) => a.enabled && a.imap_host);
    const badges: Record<string, number> = {
        inbox: context.unread,
        scheduled: [
            'scheduled',
            'queued',
            'paused',
            'review',
            'failed',
            'uncertain',
            'processing',
        ].reduce((n, k) => n + Number(counts[k] ?? 0), 0),
        drafts: counts.draft,
    };
    usePoll(60000, {
        only: [
            'counts',
            'accounts',
            'rows',
            'unread',
            'health',
            'runs',
            'reminders',
            'agentRuns',
        ],
    });
    function compose(data: Editor = {}) {
        setNav(false);
        if (!accounts.some((a) => a.enabled)) {
            connect(true);
        } else {
            write(data);
        }
    }
    useEffect(() => {
        function shortcuts(e: KeyboardEvent) {
            if (e.key === 'Escape') setNav(false);
            if (
                editor ||
                add ||
                assistant ||
                palette ||
                document.querySelector('[role=dialog]')
            )
                return;
            if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                show(true);
                return;
            }
            if (
                (e.target as HTMLElement).matches(
                    'input,textarea,select,[contenteditable]',
                ) ||
                e.altKey ||
                e.ctrlKey ||
                e.metaKey
            )
                return;
            if (e.key === 'c') compose();
            if (e.key === '/') {
                e.preventDefault();
                document.getElementById('search-mail')?.focus();
            }
        }
        window.addEventListener('keydown', shortcuts);
        return () => window.removeEventListener('keydown', shortcuts);
    });
    function refresh() {
        setBusy(true);
        const done = () => setBusy(false);
        if (syncing?.enabled && syncing.imap_host && view === 'inbox')
            router.post(
                syncMail(syncing.id).url,
                {},
                {
                    onError: errorToast,
                    onSuccess: () => toast.success('Synced ' + syncing.email),
                    onFinish: done,
                },
            );
        else router.reload({ onFinish: done });
    }
    return (
        <main className="air flex h-dvh overflow-hidden bg-[var(--wash)] text-[var(--ink)]">
            <Head title={label} />
            {nav && (
                <button
                    aria-label="Dismiss menu"
                    className="fixed inset-0 z-20 bg-black/30 md:hidden"
                    onClick={() => setNav(false)}
                />
            )}
            <aside
                className={
                    'fixed inset-y-0 left-0 z-30 w-[248px] shrink-0 flex-col gap-5 bg-[var(--wash)] px-4 py-5 md:static md:w-[222px] xl:w-[240px] ' +
                    (nav ? 'flex ' : 'hidden ') +
                    (compact ? 'md:hidden' : 'md:flex')
                }
            >
                <div className="flex items-center justify-between pl-2">
                    <Brand />
                    <button
                        className="icon md:!hidden"
                        onClick={() => setNav(false)}
                        aria-label="Close navigation"
                    >
                        <X />
                    </button>
                </div>
                <button
                    className="primary !h-11 !justify-start !px-4 shadow-sm"
                    onClick={() => compose()}
                >
                    <MailPlus size={18} />
                    Compose<kbd className="ml-auto opacity-80">C</kbd>
                </button>
                <nav
                    aria-label="Workspace"
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    {modules.map(([key, name, Icon], i) => (
                        <div key={key}>
                            {[7, 13].includes(i) && (
                                <p className="mt-5 mb-2 px-3 text-[10px] font-semibold tracking-[.16em] text-muted-foreground uppercase">
                                    {i === 7 ? 'Workspace' : 'Manage'}
                                </p>
                            )}
                            <button
                                aria-current={key === view ? 'page' : undefined}
                                className="nav-link"
                                onClick={() => go(key, i < 7 ? account : 0)}
                            >
                                <Icon size={17} strokeWidth={1.7} />
                                {name}
                                {!!badges[key] && (
                                    <span className="ml-auto text-xs tabular-nums">
                                        {badges[key]}
                                    </span>
                                )}
                            </button>
                        </div>
                    ))}
                </nav>
                <div className="flex items-center gap-2 border-t pt-4">
                    <button
                        onClick={() => go('settings')}
                        className="avatar shade0"
                    >
                        {user.name.slice(0, 1)}
                    </button>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {user.name}
                        <span className="block truncate text-xs font-normal text-muted-foreground">
                            {user.email}
                        </span>
                    </span>
                    <Link
                        href={logout()}
                        as="button"
                        className="icon"
                        aria-label="Sign out"
                    >
                        <LogOut size={16} />
                    </Link>
                </div>
            </aside>
            <section className="flex min-w-0 flex-1 flex-col pb-0 md:py-3 md:pr-3">
                <header className="flex min-h-16 items-center gap-2 px-3 pb-1 md:pb-3">
                    <button
                        className="icon md:!hidden"
                        aria-label="Menu"
                        onClick={() => setNav(true)}
                    >
                        <Menu size={19} />
                    </button>
                    <button
                        className="icon !hidden md:!flex"
                        aria-label="Toggle sidebar"
                        onClick={() => collapse(!compact)}
                    >
                        <PanelLeft size={18} />
                    </button>
                    {context.rows ? (
                        <form
                            className="relative flex max-w-[560px] min-w-0 flex-1 items-center"
                            onSubmit={(e) => {
                                e.preventDefault();
                                go(
                                    view,
                                    account,
                                    e.currentTarget.querySelector('input')
                                        ?.value ?? '',
                                );
                            }}
                        >
                            <Search
                                className="absolute left-3 text-muted-foreground"
                                size={16}
                            />
                            <input
                                aria-label="Search mail"
                                id="search-mail"
                                className="!border-transparent !bg-[var(--surface)] !pl-10 shadow-xs"
                                name="q"
                                placeholder="Search mail"
                                defaultValue={context.q}
                            />
                            <kbd className="absolute right-3 text-muted-foreground">
                                /
                            </kbd>
                        </form>
                    ) : (
                        <div />
                    )}
                    <button
                        className="soft ml-auto !bg-transparent"
                        aria-label="Command palette"
                        onClick={() => show(true)}
                    >
                        <Command size={15} />
                        <span className="hidden sm:inline">K</span>
                    </button>
                    <ThemePicker />
                    <button
                        aria-label="Change theme"
                        className="icon"
                        onClick={() =>
                            updateAppearance(
                                resolvedAppearance === 'dark'
                                    ? 'light'
                                    : 'dark',
                            )
                        }
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun size={18} />
                        ) : (
                            <Moon size={18} />
                        )}
                    </button>
                    <button
                        aria-label="Compose"
                        className="primary !px-3 md:!hidden"
                        onClick={() => compose()}
                    >
                        <Plus size={17} />
                    </button>
                </header>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden border bg-[var(--surface)] shadow-xs md:rounded-2xl">
                    <div className="flex flex-wrap items-center gap-2 border-b px-4 py-4 sm:px-6">
                        <h1 className="mr-2 text-[22px] leading-8 font-semibold tracking-tight">
                            {label}
                        </h1>
                        {context.rows && (
                            <label className="relative flex min-w-0 items-center">
                                <select
                                    aria-label="Filter by account"
                                    className="!max-w-[155px] appearance-none !rounded-full !py-1.5 !pr-7 !text-xs"
                                    value={account}
                                    onChange={(e) =>
                                        go(view, Number(e.target.value))
                                    }
                                >
                                    <option value="0">All accounts</option>
                                    {accounts.map((a) => (
                                        <option value={a.id} key={a.id}>
                                            {a.email}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={13}
                                    className="pointer-events-none absolute right-2"
                                />
                            </label>
                        )}
                        <div className="ml-auto flex items-center gap-2">
                            {!live && <span className="tag">Simulation</span>}
                            {view === 'inbox' && syncing && (
                                <small className="hidden text-muted-foreground xl:block">
                                    Last sync · {time(syncing.synced_at)}
                                </small>
                            )}
                            <button
                                disabled={busy}
                                className="icon"
                                aria-label="Refresh"
                                onClick={refresh}
                            >
                                <RefreshCw
                                    className={busy ? 'animate-spin' : ''}
                                    size={16}
                                />
                            </button>
                        </div>
                    </div>
                    {context.reminders?.map((m) => (
                        <div
                            key={m}
                            className="bg-[var(--tint)] px-5 py-2 text-sm"
                            role="status"
                        >
                            Reminder · {m}
                        </div>
                    ))}
                    <Suspense
                        fallback={
                            <div className="m-5 h-36 animate-pulse rounded-xl bg-accent" />
                        }
                    >
                        {view === 'settings' ? (
                            <Accounts context={context} />
                        ) : view === 'health' || view === 'analytics' ? (
                            <Health context={context} />
                        ) : view === 'campaigns' ? (
                            <Campaigns context={context} />
                        ) : ['calendar', 'tasks'].includes(view) ? (
                            <Planner context={context} />
                        ) : view === 'agents' ? (
                            <Agents context={context} />
                        ) : view === 'integrations' ? (
                            <Assistant context={context} />
                        ) : ['workflows', 'approvals'].includes(view) ? (
                            <Flows context={context} />
                        ) : (
                            <Reader
                                key={[view, account, context.q, context.filter, context.rows?.current_page].join(':')}
                                context={context}
                                write={compose}
                                connect={() => connect(true)}
                                ask={ask}
                            />
                        )}
                        {assistant && (
                            <Assistant
                                context={context}
                                source={assistant}
                                close={() => ask(undefined)}
                                write={compose}
                            />
                        )}
                    </Suspense>
                </div>
            </section>
            {add && (
                <AccountForm context={context} close={() => connect(false)} />
            )}
            {editor && (
                <Composer
                    context={context}
                    editor={editor}
                    close={() => write(undefined)}
                />
            )}
            {palette && (
                <Modal title="Quick actions" close={() => show(false)}>
                    <input
                        aria-label="Find an action"
                        autoFocus
                        placeholder="Type a page or command…"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                    />
                    <div className="max-h-[45vh] overflow-y-auto">
                        {[['compose', 'Compose'], ...modules]
                            .filter((m) =>
                                m[1]
                                    .toLowerCase()
                                    .includes(query.toLowerCase()),
                            )
                            .map(([key, name]) => (
                                <button
                                    key={key}
                                    className="nav-link"
                                    onClick={() => {
                                        show(false);
                                        if (key === 'compose') compose();
                                        else go(key);
                                    }}
                                >
                                    {name}
                                    <ArrowRight size={14} className="ml-auto" />
                                </button>
                            ))}
                    </div>
                </Modal>
            )}
        </main>
    );
}
