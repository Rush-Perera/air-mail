import { router } from '@inertiajs/react';
import {
    Archive,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Forward,
    Inbox,
    MailOpen,
    Paperclip,
    Reply,
    ReplyAll,
    Star,
    Trash2,
    Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Horizon } from '@/components/airmark';
import { attachment, markMail, transition } from '@/routes';
import { errorToast, go, post, time } from './core';
import type { Context, Editor, Row } from './core';
import type { Preview } from './email-document';
import EmailView from './email-view';

function initials(text: string) {
    return text
        .split(/[ .@]/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}
export default function Reader({
    context: c,
    write,
    connect,
    ask,
}: {
    context: Context;
    write: (v: Editor) => void;
    connect: () => void;
    ask: (r: Row) => void;
}) {
    const [chosen, select] = useState<number>();
    const { rows, view, account, q } = c;
    const list = rows?.data ?? [];
    const inbound = ['inbox', 'archive', 'trash', 'starred'].includes(view);
    const item = list.find((x) => x.id === chosen) ?? list[0];
    const [wide, setWide] = useState(() => window.matchMedia('(min-width: 64rem)').matches);
    const [body, setBody] = useState<{ id: number; preview?: Preview; error?: string }>();
    const [attempt, retry] = useState(0);
    const bodyId = inbound && item && (chosen || wide) ? item.id : null;
    useEffect(() => {
        const screen = window.matchMedia('(min-width: 64rem)');
        const update = () => setWide(screen.matches);
        screen.addEventListener('change', update);
        return () => screen.removeEventListener('change', update);
    }, []);
    useEffect(() => {
        if (!bodyId) return;
        let active = true;
        const delay = window.setTimeout(() => {
            const data = new FormData();
            data.set('_method', 'PATCH');
            data.set('action', 'preview');
            data.set('rich', '1');
            post<Preview>(markMail(bodyId).url, data)
                .then(result => {
                    if (active) setBody({id: bodyId, preview: result});
                })
                .catch(() => {
                    if (active) setBody({id: bodyId, error: 'Could not open this message. Check your connection or refresh this mailbox.'});
                });
        }, 80);
        return () => { active = false; window.clearTimeout(delay); };
    }, [bodyId, attempt]);
    const loaded = inbound && item && body?.id === item.id ? body : undefined;
    const current = loaded?.preview ? { ...item, body: loaded.preview.body } : item;
    if (!current)
        return (
            <div className="m-auto flex max-w-sm flex-col items-center gap-3 p-6 text-center">
                <div className="h-36 w-56 overflow-hidden rounded-[48%]">
                    <Horizon />
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                    {!c.accounts.length
                        ? 'Bring your mail together'
                        : q
                          ? 'No matches'
                          : 'Nothing here yet'}
                </h2>
                <p className="mb-2 text-sm text-muted-foreground">
                    {!c.accounts.length
                        ? 'Connect your first mailbox to write, schedule and read messages here.'
                        : inbound
                          ? 'Refresh a connected inbox or change the search filter.'
                          : 'Compose a message and choose a send time.'}
                </p>
                <button
                    className="primary"
                    onClick={() =>
                        !c.accounts.length
                            ? connect()
                            : inbound
                              ? go(
                                    view === 'inbox' && !q
                                        ? 'settings'
                                        : 'inbox',
                                )
                              : write({})
                    }
                >
                    {!c.accounts.length
                        ? 'Connect a mailbox'
                        : inbound
                          ? view === 'inbox' && !q
                              ? 'Manage accounts'
                              : 'Show inbox'
                          : 'Compose'}
                </button>
            </div>
        );
    const sender = c.accounts.find((a) => a.id === current.mail_account_id);
    const title = (row: Row) =>
        row.sender_name ||
        row.sender ||
        row.recipients?.to.join(', ') ||
        'No recipient';
    function act(row: Row, action: string) {
        router.patch(
            row.status ? transition(row.id).url : markMail(row.id).url,
            { action, revision: row.revision },
            { onError: errorToast, preserveScroll: true },
        );
    }
    function open(row: Row) {
        select(row.id);
        if (row.id !== item?.id) setBody(undefined);
        if (inbound && row.unread) {
            if (c.filter === 'unread') {
                const data = new FormData();
                data.set('_method', 'PATCH');
                data.set('action', 'seen');
                void post(markMail(row.id).url, data).catch(() => errorToast({read: 'Could not mark as read.'}));
            } else act(row, 'seen');
        }
    }
    function respond(mode: string) {
        const all = current.copies
            ?.split(', ')
            .filter((x) => ![sender?.email, current.sender].includes(x))
            .join(', ');
        write({
            account: sender?.id,
            reply: mode === 'forward' ? undefined : current.id,
            to: mode === 'forward' ? '' : current.sender,
            cc: mode === 'all' ? all : '',
            subject:
                (mode === 'forward' ? 'Fwd: ' : 'Re: ') +
                current.subject.replace(/^(Re: )+/i, ''),
            body:
                '\n\nOn ' +
                time(current.received_at) +
                ', ' +
                current.sender +
                ' wrote:\n' +
                (current.body ?? '')
                    .split('\n')
                    .map((line) => '> ' + line)
                    .join('\n'),
        });
    }
    const related =
        current?.message_id || current?.reply_id
            ? list.filter(
                  (r) =>
                      r.id !== current.id &&
                      r.mail_account_id === current.mail_account_id &&
                      ((current.message_id &&
                          r.reply_id === current.message_id) ||
                          (current.reply_id &&
                              (r.message_id === current.reply_id ||
                                  r.reply_id === current.reply_id))),
              )
            : [];
    return (
        <div className="mail-reader flex min-h-0 min-w-0 flex-1">
            <div
                className={
                    (chosen ? 'hidden ' : 'flex ') +
                    'mail-sidebar w-full min-w-0 shrink-0 flex-col border-r lg:flex lg:w-[36%] lg:max-w-[420px] lg:min-w-[310px]'
                }
            >
                <div className="flex items-center justify-between border-b px-5 py-3 text-xs text-muted-foreground">
                    <span>{rows?.total} messages</span>
                    {inbound && (
                        <select
                            aria-label="Filter mail"
                            className="!w-auto !border-0 !p-1"
                            value={c.filter ?? ''}
                            onChange={(e) =>
                                go(view, account, q, 1, e.target.value)
                            }
                        >
                            <option value="">Newest first</option>
                            <option value="unread">Unread only</option>
                            <option value="oldest">Oldest first</option>
                        </select>
                    )}
                </div>
                <div className="mail-list min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-2">
                    {list.map((r, i) => (
                        <button
                            key={r.id}
                            className={
                                'mail-row ' +
                                (current.id === r.id ? 'active' : '')
                            }
                            onClick={() => open(r)}
                        >
                            <span className={'avatar shade' + (i % 5)}>
                                {initials(title(r))}
                            </span>
                            <span className="grid min-w-0 gap-1">
                                <span className="flex items-center gap-2">
                                    <strong className="truncate">
                                        {title(r)}
                                    </strong>
                                    {!!r.unread && (
                                        <span className="size-2 shrink-0 rounded-full bg-[var(--accent-ink)]" />
                                    )}
                                    <small className="ml-auto text-[11px] whitespace-nowrap text-muted-foreground">
                                        {r.local?.replace('T', ' ').slice(5) ??
                                            time(r.received_at ?? r.updated_at)}
                                    </small>
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="truncate text-sm font-medium">
                                        {r.subject || '(No subject)'}
                                    </span>
                                    {!!r.starred && (
                                        <Star
                                            className="shrink-0 fill-amber-400 text-amber-400"
                                            size={14}
                                        />
                                    )}
                                </span>
                                <span className="truncate text-[13px] text-muted-foreground">
                                    {r.status ? (
                                        r.status === 'simulated' ? 'Not sent' : <span className="tag">{r.status}</span>
                                    ) : (
                                        r.body || r.sender
                                    )}
                                </span>
                            </span>
                        </button>
                    ))}
                </div>
                {rows && rows.last_page > 1 && (
                    <div className="flex items-center justify-center gap-3 border-t p-2">
                        <button
                            aria-label="Previous"
                            disabled={rows.current_page === 1}
                            onClick={() =>
                                go(
                                    view,
                                    account,
                                    q,
                                    rows.current_page - 1,
                                    c.filter,
                                )
                            }
                        >
                            <ChevronLeft />
                        </button>
                        {rows.current_page} / {rows.last_page}
                        <button
                            aria-label="Next"
                            disabled={rows.current_page === rows.last_page}
                            onClick={() =>
                                go(
                                    view,
                                    account,
                                    q,
                                    rows.current_page + 1,
                                    c.filter,
                                )
                            }
                        >
                            <ChevronRight />
                        </button>
                    </div>
                )}
            </div>
            <article
                key={current.id}
                className={
                    (chosen ? 'flex ' : 'hidden ') +
                    'min-w-0 flex-1 flex-col lg:flex'
                }
            >
                <div className="flex min-h-14 flex-wrap items-center gap-1 border-b px-4 py-2">
                    <button
                        className="icon lg:!hidden"
                        aria-label="Back to messages"
                        onClick={() => select(undefined)}
                    >
                        <ArrowLeft />
                    </button>
                    {inbound ? (
                        <>
                            {[
                                ['star', Star],
                                ['unread', MailOpen],
                                [
                                    view === 'archive' || view === 'trash'
                                        ? 'inbox'
                                        : 'archive',
                                    view === 'archive' || view === 'trash'
                                        ? Inbox
                                        : Archive,
                                ],
                                ['trash', Trash2],
                            ].map(([label, Icon]) => (
                                <button
                                    key={String(label)}
                                    className="icon"
                                    title={String(label)}
                                    aria-label={String(label)}
                                    onClick={() => act(current, String(label))}
                                >
                                    <Icon size={17} />
                                </button>
                            ))}
                            <button
                                className="soft ml-auto"
                                onClick={() => ask(current)}
                            >
                                <Sparkles size={15} />
                                Assistant
                            </button>
                        </>
                    ) : (
                        <>
                            {!current.campaign_id &&
                                [
                                    'draft',
                                    'scheduled',
                                    'queued',
                                    'review',
                                    'paused',
                                ].includes(current.status ?? '') && (
                                    <button
                                        className="primary"
                                        onClick={() => write({ row: current })}
                                    >
                                        Edit{' '}
                                        {current.status === 'draft'
                                            ? 'draft'
                                            : 'schedule'}
                                    </button>
                                )}
                            {(
                                {
                                    draft: ['cancel'],
                                    scheduled: ['pause', 'cancel'],
                                    queued: ['pause', 'cancel'],
                                    paused: ['resume', 'cancel'],
                                    review: ['cancel'],
                                    failed: ['retry', 'cancel'],
                                } as Record<string, string[]>
                            )[current.status ?? '']?.map((a) => (
                                <button
                                    className="soft capitalize"
                                    key={a}
                                    onClick={() => {
                                        if (
                                            a !== 'retry' ||
                                            window.confirm(
                                                'Retry on the next cron run?',
                                            )
                                        )
                                            act(current, a);
                                    }}
                                >
                                    {a}
                                </button>
                            ))}
                        </>
                    )}
                </div>
                <div className="min-w-0 overflow-y-auto p-4 sm:p-6 xl:p-10">
                    <h2 className="mb-6 text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">
                        {current.subject || '(No subject)'}
                    </h2>
                    <div className="mb-7 flex items-center gap-3">
                        <span className="avatar shade0">
                            {initials(
                                current.sender_name || sender?.name || 'Me',
                            )}
                        </span>
                        <div className="min-w-0 text-sm wrap-anywhere">
                            <strong>
                                {current.sender_name || sender?.name}
                            </strong>{' '}
                            {current.sender || sender?.email}
                            <p className="text-muted-foreground">
                                To{' '}
                                {current.sender
                                    ? sender?.email
                                    : title(current)}
                            </p>
                        </div>
                    </div>
                    {current.status ? (
                        <div className="panel mb-5 text-sm">
                            {current.status === 'simulated' ? 'Not sent' : <span className="tag">{current.status}</span>}{' '}
                            {current.local?.replace('T', ' ')}{' '}
                            {current.local && current.timezone}{' '}
                            {current.sandbox && current.status !== 'simulated' && current.status !== 'draft' && ' · Delivery disabled'}
                            <p>{current.detail}</p>
                            {(['cc', 'bcc'] as const).map((k) =>
                                current.recipients?.[k]?.length ? (
                                    <p key={k}>
                                        {k.toUpperCase()}{' '}
                                        {current.recipients[k].join(', ')}
                                    </p>
                                ) : null,
                            )}
                        </div>
                    ) : (
                        <small className="text-muted-foreground">
                            {time(current.received_at)} · Colombo · Local
                            mailbox actions
                        </small>
                    )}
                    <div className="my-5 text-[15px] leading-7 wrap-anywhere whitespace-pre-wrap">
                        {!inbound ? (
                            current.body_html ? (
                                <EmailView key={current.id} preview={{ html: current.body_html, body: current.body, images: {} }} />
                            ) : current.body
                        ) : loaded?.preview?.html ? (
                            <EmailView key={current.id} preview={loaded.preview} />
                        ) : loaded?.preview ? loaded.preview.body : (
                            <>
                                {loaded?.error ? (
                                    <div className="mb-3 flex items-center justify-between gap-2 text-sm" role="alert">
                                        <span>{current.body ? 'Showing saved text. The original could not be loaded.' : loaded.error}</span>
                                        <button className="soft" onClick={() => {
                                            setBody(undefined);
                                            retry(n => n + 1);
                                        }}>Retry</button>
                                    </div>
                                ) : <span role="status" className="mb-2 block text-sm text-muted-foreground">Opening message…</span>}
                                {current.body}
                            </>
                        )}
                    </div>
                    {!!related.length && (
                        <section className="my-4 border-t pt-4">
                            <h3 className="mb-2 text-sm font-semibold">
                                Related on this page
                            </h3>
                            {related.map((r) => (
                                <button
                                    className="nav-link truncate"
                                    key={r.id}
                                    onClick={() => open(r)}
                                >
                                    {title(r)} · {r.subject}
                                </button>
                            ))}
                        </section>
                    )}
                    {current.attachments?.map((file, index) => (
                        <a
                            className="soft"
                            key={index}
                            href={attachment.url({ id: current.id, index })}
                        >
                            <Paperclip size={14} />
                            {file}
                        </a>
                    ))}
                    {inbound && current.body && (
                        <div className="mt-9 flex flex-wrap gap-2">
                            <button
                                className="primary"
                                onClick={() => respond('reply')}
                            >
                                <Reply size={16} />
                                Reply
                            </button>
                            <button
                                className="soft"
                                onClick={() => respond('all')}
                            >
                                <ReplyAll size={16} />
                                Reply all
                            </button>
                            <button
                                className="soft"
                                onClick={() => respond('forward')}
                            >
                                <Forward size={16} />
                                Forward
                            </button>
                        </div>
                    )}
                </div>
            </article>
        </div>
    );
}
