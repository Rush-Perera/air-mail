import { Form, router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { askAi, configureAi, planItem, manageAgent } from '@/routes';
import { Modal, errorToast, go, post, zone } from './core';
import type { Context, Row, Editor } from './core';
type Suggestion = { answer: string; meeting: string; task: string };
type Props = {
    context: Context & {
        agents?: {
            id: number;
            name: string;
            enabled: boolean;
            mail_account_id: number;
        }[];
        ai?: boolean;
        provider?: { model: string; daily_cents: number; enabled: boolean };
    };
    source?: Row;
    close?: () => void;
    write?: (editor: Editor) => void;
};
export default function Assistant({ context: c, source, close, write }: Props) {
    const [result, set] = useState<Suggestion>();
    const [busy, waiting] = useState(false);
    const [prompt, request] = useState(
        'Summarize this email and list any action items.',
    );
    const provider = c.provider;
    if (!source || !close)
        return (
            <section className="pane">
                <div className="panel max-w-xl">
                    <h2>OpenAI</h2>
                    <p className="mb-5 text-muted-foreground">
                        {c.ai
                            ? 'Server enabled'
                            : 'Server disabled · WORKSPACE_AI is off'}
                        . Enable access per mailbox in Settings. Each request
                        needs separate consent.
                    </p>
                    <Form
                        {...configureAi.form()}
                        resetOnSuccess={['password']}
                        onSuccess={() =>
                            toast.success('Provider settings saved')
                        }
                        onError={errorToast}
                        className="grid gap-3"
                    >
                        <label>
                            API key
                            <input
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder={
                                    provider ? 'Leave blank to keep key' : ''
                                }
                            />
                        </label>
                        <label>
                            Model
                            <select name="model" defaultValue={provider?.model}>
                                <option>gpt-5.4-nano</option>
                                <option>gpt-5.4-mini</option>
                            </select>
                        </label>
                        <label>
                            Estimated daily budget in US cents
                            <input
                                type="number"
                                name="daily_cents"
                                defaultValue={provider?.daily_cents ?? 10}
                            />
                        </label>
                        <label>
                            <input type="hidden" name="enabled" value="0" />
                            <input
                                name="enabled"
                                type="checkbox"
                                value="1"
                                defaultChecked={Boolean(provider?.enabled)}
                            />{' '}
                            Enable assistant
                        </label>
                        <button className="primary">Save provider</button>
                    </Form>
                </div>
            </section>
        );
    const allowed =
        c.ai &&
        provider?.enabled &&
        c.accounts.find((a) => a.id === source.mail_account_id)?.ai_allowed;
    return (
        <Modal title="Mail assistant" close={close}>
            <p>{source.subject}</p>
            {!allowed ? (
                <>
                    <p>
                        Enable the provider and mailbox permissions first. No
                        message has been shared.
                    </p>
                    <button className="soft" onClick={() => go('integrations')}>
                        Provider settings
                    </button>
                </>
            ) : !source.body ? (
                <p>Load this message first.</p>
            ) : (
                <>
                    <div className="flex flex-wrap gap-2">
                        {[
                            'Summarize',
                            'Draft a reply',
                            'Translate to English',
                            'Rewrite in a friendly tone',
                            'Suggest category and priority',
                            'Extract meeting and tasks',
                        ].map((t) => (
                            <button
                                className="soft"
                                key={t}
                                onClick={() => request(t)}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                    <form
                        className="grid gap-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            waiting(true);
                            void post<Suggestion>(
                                askAi.url(),
                                new FormData(e.currentTarget),
                            )
                                .then(set)
                                .catch((e) => toast.error(String(e)))
                                .finally(() => waiting(false));
                        }}
                    >
                        <input type="hidden" name="message" value={source.id} />
                        <textarea
                            required
                            name="prompt"
                            aria-label="Request"
                            value={prompt}
                            onChange={(e) => request(e.target.value)}
                        />
                        <label>
                            <input name="consent" required type="checkbox" />{' '}
                            Share this request and up to 6 KB of subject and
                            body with OpenAI.
                        </label>
                        <button disabled={busy} className="primary">
                            {busy ? 'Thinking…' : 'Ask assistant'}
                        </button>
                    </form>
                    {c.agents
                        ?.filter(
                            (a) =>
                                a.enabled &&
                                a.mail_account_id === source.mail_account_id,
                        )
                        .map((a) => (
                            <button
                                className="soft"
                                key={a.id}
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            'Share the selected subject and message text with OpenAI for one run of ' +
                                                a.name +
                                                '?',
                                        )
                                    )
                                        router.patch(
                                            manageAgent(a.id).url,
                                            {
                                                message: source.id,
                                                consent: true,
                                                token: crypto.randomUUID(),
                                                action: 'run',
                                            },
                                            {
                                                onError: errorToast,
                                                onSuccess: () => go('agents'),
                                            },
                                        );
                                }}
                            >
                                Run {a.name}
                            </button>
                        ))}
                    {result && (
                        <>
                            <textarea
                                aria-label="Suggested text"
                                rows={6}
                                value={result.answer}
                                onChange={(e) =>
                                    set({ ...result, answer: e.target.value })
                                }
                            />
                            <button
                                className="soft"
                                onClick={() => {
                                    close();
                                    write?.({
                                        account: source.mail_account_id,
                                        reply: source.id,
                                        to: source.sender,
                                        subject: 'Re: ' + source.subject,
                                        body: result.answer,
                                    });
                                }}
                            >
                                Edit as reply
                            </button>
                            {(['task', 'meeting'] as const).map(
                                (key) =>
                                    result[key] && (
                                        <Form
                                            key={key}
                                            {...planItem.form()}
                                            className="grid gap-2"
                                            onError={errorToast}
                                            onSuccess={() =>
                                                toast.success(
                                                    'Saved to planner',
                                                )
                                            }
                                        >
                                            <input
                                                type="hidden"
                                                name="kind"
                                                value={
                                                    key === 'task'
                                                        ? 'tasks'
                                                        : 'calendar'
                                                }
                                            />
                                            <input
                                                type="hidden"
                                                name="timezone"
                                                value={zone}
                                            />
                                            <input
                                                type="hidden"
                                                name="message_id"
                                                value={source.id}
                                            />
                                            <input
                                                type="hidden"
                                                name="minutes"
                                                value="30"
                                            />
                                            <input
                                                type="hidden"
                                                name="repeat"
                                                value="none"
                                            />
                                            <input
                                                aria-label="Title"
                                                name="title"
                                                defaultValue={result[key]}
                                            />
                                            <label>
                                                Time in Colombo
                                                <input
                                                    name="when"
                                                    type="datetime-local"
                                                    required
                                                />
                                            </label>
                                            <button className="soft">
                                                Create {key}
                                            </button>
                                        </Form>
                                    ),
                            )}
                        </>
                    )}
                </>
            )}
        </Modal>
    );
}
