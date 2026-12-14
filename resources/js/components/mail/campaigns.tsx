import { Form, router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
    batch,
    controlBatch,
    exportBatch,
    previewBatch,
    suppress,
} from '@/routes';
import { Sender, Zones, errorToast, go, post } from './core';
import type { Context } from './core';
type Preview = {
    proof: string;
    signature: string;
    rows: { email: string; subject: string; body: string }[];
};
export default function Campaigns({
    context: c,
}: {
    context: Context & {
        campaigns?: {
            id: number;
            name: string;
            status: string;
            total: number;
        }[];
        suppressed?: string[];
    };
}) {
    const [preview, setPreview] = useState<Preview>();
    const [busy, setBusy] = useState(false);
    const form = useRef<HTMLFormElement>(null);
    async function submit() {
        if (!form.current) return;
        const data = new FormData(form.current);
        setBusy(true);
        try {
            if (preview) {
                data.set('proof', preview.proof);
                await post(batch.url(), data);
                toast.success('Batch scheduled');
                go('scheduled');
            } else setPreview(await post<Preview>(previewBatch.url(), data));
        } catch (e) {
            toast.error(String(e));
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="pane">
            <div className="grid gap-4 lg:grid-cols-2">
                <form
                    ref={form}
                    className="panel grid content-start gap-3"
                    onChange={() => setPreview(undefined)}
                    onSubmit={(e) => {
                        e.preventDefault();
                        void submit();
                    }}
                >
                    <h2>Personalized batch</h2>
                    <input
                        aria-label="Campaign name"
                        placeholder="Campaign name"
                        name="name"
                        required
                    />
                    <Sender accounts={c.accounts} />
                    <label>
                        CSV, plain-text EML or flat ZIP · up to 100 recipients
                        <input
                            type="file"
                            className="block w-full file:rounded-lg file:bg-accent file:p-2"
                            name="file"
                            accept=".csv,.eml,.zip"
                            required
                        />
                    </label>
                    <label>
                        CSV email column
                        <input name="column" defaultValue="email" />
                    </label>
                    <input
                        name="subject"
                        aria-label="Subject"
                        placeholder="Subject for CSV recipients"
                    />
                    <textarea
                        name="body"
                        rows={5}
                        aria-label="Personalized template"
                        placeholder="Use headings such as {{name}} in your CSV template."
                    />
                    <label>
                        Send at
                        <input type="datetime-local" name="when" required />
                    </label>
                    <Zones />
                    <p className="text-xs text-muted-foreground">
                        Each recipient gets a separate email. Quota delays may
                        move late messages to review.
                    </p>
                    <button disabled={busy} className="primary">
                        {preview
                            ? 'Schedule ' +
                              preview.rows.length +
                              ' individual emails'
                            : 'Preview recipients'}
                    </button>
                </form>
                <section>
                    {preview ? (
                        <div className="panel max-h-[66vh] overflow-y-auto">
                            <h2>Review all messages</h2>
                            {preview.rows.map((row) => (
                                <article
                                    className="grid gap-2 border-t py-4"
                                    key={row.email}
                                >
                                    <strong>{row.email}</strong>
                                    {row.subject}
                                    <p className="whitespace-pre-line">
                                        {row.body}
                                        {preview.signature &&
                                            '\n\n' + preview.signature}
                                    </p>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <>
                            {[...new Set(c.campaigns?.map((v) => v.id))].map(
                                (id) => (
                                    <section className="panel" key={id}>
                                        <h2>
                                            {
                                                c.campaigns?.find(
                                                    (v) => v.id === id,
                                                )?.name
                                            }
                                        </h2>
                                        {c.campaigns
                                            ?.filter((v) => v.id === id)
                                            .map((v) => (
                                                <span
                                                    className="tag mr-2"
                                                    key={v.status}
                                                >
                                                    {v.total} {v.status}
                                                </span>
                                            ))}
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {['pause', 'resume', 'cancel'].map(
                                                (action) => (
                                                    <button
                                                        key={action}
                                                        className="soft capitalize"
                                                        onClick={() => {
                                                            if (
                                                                action !==
                                                                    'cancel' ||
                                                                window.confirm(
                                                                    'Cancel pending messages?',
                                                                )
                                                            )
                                                                router.patch(
                                                                    controlBatch(
                                                                        id,
                                                                    ).url,
                                                                    { action },
                                                                    {
                                                                        onError:
                                                                            errorToast,
                                                                    },
                                                                );
                                                        }}
                                                    >
                                                        {action}
                                                    </button>
                                                ),
                                            )}
                                            <a
                                                href={exportBatch.url(id)}
                                                className="soft"
                                            >
                                                Export CSV
                                            </a>
                                        </div>
                                    </section>
                                ),
                            )}
                            <Form
                                {...suppress.form()}
                                className="panel grid gap-2"
                                resetOnSuccess
                                onError={errorToast}
                            >
                                <h2>Suppressed addresses</h2>
                                <p className="text-sm text-muted-foreground">
                                    Block an opted-out address across every
                                    mailbox.
                                </p>
                                <input
                                    required
                                    name="email"
                                    type="email"
                                    aria-label="Address to suppress"
                                />
                                <button className="soft">Block address</button>
                                {c.suppressed?.map((email) => (
                                    <p key={email}>{email}</p>
                                ))}
                            </Form>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}
