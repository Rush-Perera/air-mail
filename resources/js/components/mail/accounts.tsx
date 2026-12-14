import { Form, Link, router } from '@inertiajs/react';
import { CheckCircle2, Plus, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { mailbox, probe, syncMail } from '@/routes';
import { edit } from '@/routes/profile';
import { Modal, errorToast, time } from './core';
import type { Account, Context } from './core';
export function AccountForm({
    context,
    item,
    close,
}: {
    context: Context;
    item?: Account;
    close: () => void;
}) {
    return (
        <Modal
            title={item ? 'Mailbox settings' : 'Connect a mailbox'}
            close={close}
        >
            <Form
                {...mailbox.form()}
                onSuccess={() => {
                    toast.success('Mailbox saved');
                    close();
                }}
                resetOnSuccess={['password']}
                className="grid gap-3"
            >
                {({ processing, errors }) => (
                    <>
                        <input name="id" type="hidden" value={item?.id ?? ''} />
                        <label>
                            Sender name
                            <input
                                name="name"
                                defaultValue={item?.name}
                                required
                            />
                        </label>
                        <label>
                            Mailbox address
                            <input
                                name="email"
                                type="email"
                                readOnly={!!item}
                                defaultValue={item?.email}
                                required
                            />
                        </label>
                        <label>
                            App password
                            <input
                                name="password"
                                type="password"
                                required={!item}
                                autoComplete="new-password"
                                placeholder={
                                    item
                                        ? 'Leave blank to keep current password'
                                        : ''
                                }
                            />
                        </label>
                        <div className="grid grid-cols-[1fr_110px] gap-2">
                            <label>
                                SMTP server
                                <select
                                    name="smtp_host"
                                    defaultValue={item?.smtp_host}
                                >
                                    {context.hosts.map((h) => (
                                        <option key={h}>{h}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                TLS port
                                <select
                                    name="smtp_port"
                                    defaultValue={item?.smtp_port}
                                >
                                    <option>465</option>
                                    <option>587</option>
                                </select>
                            </label>
                        </div>
                        <label>
                            IMAP server · TLS 993
                            <select
                                name="imap_host"
                                defaultValue={item?.imap_host ?? ''}
                            >
                                <option value="">Sending only</option>
                                {context.hosts.map((h) => (
                                    <option key={h}>{h}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Signature
                            <textarea
                                name="signature"
                                defaultValue={item?.signature ?? ''}
                            />
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {(
                                [
                                    'hourly_limit',
                                    'start_hour',
                                    'end_hour',
                                ] as const
                            ).map((name, i) => (
                                <label key={name}>
                                    {['Hourly cap', 'From (h)', 'Until (h)'][i]}
                                    <input
                                        name={name}
                                        type="number"
                                        required
                                        min={i === 1 ? 0 : 1}
                                        max={[500, 23, 24][i]}
                                        defaultValue={
                                            item?.[name] ?? [15, 0, 24][i]
                                        }
                                    />
                                </label>
                            ))}
                        </div>
                        <small>
                            Hours use Asia/Colombo. The end hour is exclusive.
                        </small>
                        {(['enabled', 'ai_allowed'] as const).map((key, i) => (
                            <label
                                key={key}
                                className="flex items-center gap-2"
                            >
                                <input type="hidden" name={key} value="0" />
                                <input
                                    type="checkbox"
                                    name={key}
                                    value="1"
                                    defaultChecked={item?.[key] ?? i === 0}
                                />
                                {i
                                    ? 'Allow selected content for AI requests'
                                    : 'Enabled'}
                            </label>
                        ))}
                        {Object.values(errors).map((s) => (
                            <p role="alert" className="text-red-500" key={s}>
                                {s}
                            </p>
                        ))}
                        <button className="primary" disabled={processing}>
                            Save mailbox
                        </button>
                    </>
                )}
            </Form>
        </Modal>
    );
}
export function Accounts({ context }: { context: Context }) {
    const [item, setItem] = useState<Account | null>();
    return (
        <div className="pane">
            <div className="mb-6 flex flex-wrap gap-2">
                <button className="primary" onClick={() => setItem(null)}>
                    <Plus size={16} />
                    Add mailbox
                </button>
                <Link href={edit()} className="soft">
                    Profile & security
                </Link>
            </div>
            {context.accounts.map((a) => (
                <article className="panel" key={a.id}>
                    <h2>
                        {a.name} · {a.enabled ? 'Enabled' : 'Disabled'}
                    </h2>
                    <p>{a.email}</p>
                    <p className="my-2 text-sm text-muted-foreground">
                        {a.smtp_host} · {a.hourly_limit} recipients per hour
                        <br />
                        SMTP verified {time(a.tested_at)} · Inbox sync{' '}
                        {time(a.synced_at)}
                    </p>
                    <p role="alert">{a.sync_error}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button className="soft" onClick={() => setItem(a)}>
                            <Settings2 size={16} /> Edit
                        </button>
                        <button
                            className="soft"
                            onClick={() =>
                                router.post(
                                    probe(a.id).url,
                                    {},
                                    {
                                        onSuccess: () =>
                                            toast.success(
                                                'SMTP login succeeded. No email sent.',
                                            ),
                                        onError: errorToast,
                                    },
                                )
                            }
                        >
                            <CheckCircle2 size={16} />
                            Test SMTP
                        </button>
                        {a.imap_host && a.enabled && (
                            <button
                                className="soft"
                                onClick={() =>
                                    router.post(
                                        syncMail(a.id).url,
                                        {},
                                        {
                                            onError: errorToast,
                                            onSuccess: () =>
                                                toast.success(
                                                    'Inbox refreshed',
                                                ),
                                        },
                                    )
                                }
                            >
                                Sync inbox
                            </button>
                        )}
                    </div>
                </article>
            ))}
            {item !== undefined && (
                <AccountForm
                    context={context}
                    item={item ?? undefined}
                    close={() => setItem(undefined)}
                />
            )}
        </div>
    );
}
export function Health({ context: c }: { context: Context }) {
    return (
        <div className="pane">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {Object.entries({
                    'Queued jobs': c.health?.depth,
                    Overdue: c.health?.overdue,
                    Failed: c.counts.failed ?? 0,
                    'Needs review':
                        (c.counts.review ?? 0) + (c.counts.uncertain ?? 0),
                    'Provider submitted': c.counts.submitted ?? 0,
                    Simulated: c.counts.simulated ?? 0,
                    'AI cost estimate':
                        '$' + (Number(c.health?.cost ?? 0) / 1e6).toFixed(4),
                }).map(([k, v]) => (
                    <div className="panel" key={k}>
                        <p className="text-sm text-muted-foreground">{k}</p>
                        <strong className="text-3xl">{v}</strong>
                    </div>
                ))}
            </div>
            <div className="panel">
                <h2>Scheduler</h2>
                <p>Last run · {time(c.health?.clock?.last_run)}</p>
                <p>
                    Last successful run · {time(c.health?.clock?.last_success)}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                    Times use Asia/Colombo. Cron frequency, workload and
                    provider availability affect timing. Submission means the
                    provider accepted mail. Delivery remains unconfirmed.
                </p>
            </div>
            {c.accounts.map((a) => (
                <div key={a.id} className="panel">
                    {a.email} · Last sync {time(a.synced_at)} {a.sync_error}
                </div>
            ))}
        </div>
    );
}
