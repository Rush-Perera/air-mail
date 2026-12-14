import { Form, router } from '@inertiajs/react';
import { toast } from 'sonner';
import { addAgent, manageAgent } from '@/routes';
import { Sender, errorToast, time } from './core';
import type { Context } from './core';
type Agent = {
    id: number;
    name: string;
    tool: string;
    objective: string;
    enabled: boolean;
    mail_account_id: number;
};
type Run = {
    id: number;
    agent_id: number;
    updated_at: string;
    status: string;
    result: string;
    subject: string;
};
export default function Agents({
    context: c,
}: {
    context: Context & { agents?: Agent[]; agentRuns?: Run[] };
}) {
    return (
        <div className="pane">
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <Form
                    {...addAgent.form()}
                    resetOnSuccess
                    onError={errorToast}
                    onSuccess={() => toast.success('Agent saved')}
                    className="panel grid gap-3"
                >
                    <h2>New assistant</h2>
                    <label>
                        Name
                        <input
                            name="name"
                            required
                            placeholder="Application tracker"
                        />
                    </label>
                    <label>
                        Mailbox
                        <Sender accounts={c.accounts} />
                    </label>
                    <label>
                        Action
                        <select name="tool">
                            <option value="summarize">Summarize</option>
                            <option value="classify">Classify</option>
                            <option value="draft">Suggest a reply</option>
                        </select>
                    </label>
                    <label>
                        Objective
                        <textarea
                            name="objective"
                            rows={4}
                            maxLength={400}
                            required
                            placeholder="Extract the company, role and application status. Flag missing details."
                        />
                    </label>
                    <p className="text-sm text-muted-foreground">
                        Run from an open message with your consent. Each run
                        uses one request, the configured provider and the shared
                        daily budget. No autonomous actions or cross-run memory.
                    </p>
                    <button className="primary">Save assistant</button>
                </Form>
                <div>
                    {c.agents?.map((a) => (
                        <article className="panel" key={a.id}>
                            <span className="tag">
                                {a.enabled ? a.tool : 'Disabled'}
                            </span>
                            <h2>{a.name}</h2>
                            <p>{a.objective}</p>
                            <p className="my-2 text-sm text-muted-foreground">
                                {
                                    c.accounts.find(
                                        (account) =>
                                            account.id === a.mail_account_id,
                                    )?.email
                                }
                            </p>
                            {['clear', ...(a.enabled ? ['disable'] : [])].map(
                                (action) => (
                                    <button
                                        className="soft mr-2"
                                        key={action}
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    action === 'clear'
                                                        ? 'Clear results and cancel pending work?'
                                                        : 'Disable this agent?',
                                                )
                                            )
                                                router.patch(
                                                    manageAgent(a.id).url,
                                                    { action },
                                                    { onError: errorToast },
                                                );
                                        }}
                                    >
                                        {action === 'clear'
                                            ? 'Clear results'
                                            : 'Disable'}
                                    </button>
                                ),
                            )}
                            {c.agentRuns
                                ?.filter((r) => r.agent_id === a.id)
                                .map((r) => (
                                    <div
                                        key={r.id}
                                        className="mt-4 border-t pt-3"
                                    >
                                        <strong>{r.subject}</strong>
                                        <p className="text-xs">
                                            {time(r.updated_at)} · {r.status}
                                        </p>
                                        <p className="mt-2 whitespace-pre-line">
                                            {r.result}
                                        </p>
                                    </div>
                                ))}
                        </article>
                    ))}
                </div>
            </div>
        </div>
    );
}
