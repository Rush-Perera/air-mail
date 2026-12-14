import { router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    CheckCheck,
    Clock3,
    Copy,
    GripVertical,
    LayoutList,
    MousePointer2,
    Octagon,
    Play,
    Plus,
    Redo2,
    Trash2,
    Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { decide, runFlow, saveFlow } from '@/routes';
import { errorToast, time } from './core';
import type { Context } from './core';
const kinds = {
    manual: MousePointer2,
    delay: Clock3,
    approval: CheckCheck,
    task: LayoutList,
    stop: Octagon,
};
type Kind = keyof typeof kinds;
type Step = { id: string; value: string; type: Kind; next?: string | null };
type Flow = {
    id: number;
    name: string;
    enabled: boolean;
    published?: number;
    draft: string;
};
type Run = {
    id: number;
    name: string;
    step: number;
    status: string;
    dry: boolean;
    graph: string;
    history: string;
    workflow_version_id: number;
    approval?: number;
    expires_at?: string;
    due: string;
};
type Props = { context: Context & { flows?: Flow[]; runs?: Run[] } };
function node(type: Kind, value = ''): Step {
    return { id: crypto.randomUUID(), type, value };
}
function initial() {
    return [
        node('manual', 'Manual run'),
        node('delay', '60'),
        node('approval', 'Review task'),
        node('task', 'Follow up on application'),
    ];
}
export function Runs({ context: c }: Props) {
    return (
        <div className="pane">
            {!c.runs?.length && (
                <div className="panel">
                    No{' '}
                    {c.view === 'approvals'
                        ? 'pending approvals'
                        : 'workflow executions'}
                    .
                </div>
            )}
            {c.runs?.map((r) => (
                <article className="panel" key={r.id}>
                    <div className="flex flex-wrap items-center gap-3">
                        <h2>{r.name}</h2>
                        <span className="tag">
                            {r.dry ? 'Test · ' : ''}
                            {r.status}
                        </span>
                    </div>
                    <p className="mb-3 text-xs text-muted-foreground">
                        Run {r.id} · Version {r.workflow_version_id} ·{' '}
                        {time(r.due)} Colombo
                    </p>
                    {(
                        JSON.parse(r.history) as {
                            type: string;
                            at: string;
                            status: string;
                        }[]
                    ).map((step, i) => (
                        <p key={i}>
                            {time(step.at)} · {step.type} · {step.status}
                        </p>
                    ))}
                    {r.approval && r.status === 'waiting' && (
                        <>
                            <p className="my-4">
                                Create task “
                                {
                                    (JSON.parse(r.graph) as Step[])[r.step + 1]
                                        .value
                                }
                                ” due one day after processing. Expires{' '}
                                {time(r.expires_at)}.
                            </p>
                            <div className="flex gap-2">
                                {['approve', 'reject'].map((action) => (
                                    <button
                                        key={action}
                                        className="soft capitalize"
                                        onClick={() =>
                                            router.post(
                                                decide(r.approval!).url,
                                                { action },
                                                { onError: errorToast },
                                            )
                                        }
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </article>
            ))}
        </div>
    );
}
export default function Flows({ context: c }: Props) {
    const [steps, set] = useState<Step[]>(initial);
    const [past, undo] = useState<Step[][]>([]);
    const [future, redo] = useState<Step[][]>([]);
    const [id, select] = useState<number>();
    const [name, rename] = useState('Follow-up reminder');
    const [zoom, scale] = useState(1);
    const [filter, search] = useState('');
    const [runs, toggle] = useState(false);
    function change(next: Step[]) {
        undo([...past.slice(-30), steps]);
        redo([]);
        set(next);
    }
    function move(i: number, to: number) {
        const next = [...steps];
        const [current] = next.splice(i, 1);
        next.splice(to, 0, current);
        change(next);
    }
    function add(k: Kind) {
        change([
            ...steps,
            node(k, k === 'delay' ? '30' : k === 'task' ? 'New task' : k),
        ]);
    }
    function save(publish: boolean) {
        router.post(
            saveFlow.url(),
            {
                id,
                name,
                graph: JSON.stringify(
                    steps.map((s, i) => ({
                        ...s,
                        next: steps[i + 1]?.id ?? null,
                    })),
                ),
                publish,
            },
            {
                onError: errorToast,
                onSuccess: () => {
                    toast.success(publish ? 'Published' : 'Draft saved');
                    select(undefined);
                    set(initial());
                    rename('New workflow');
                },
            },
        );
    }
    if (c.view === 'approvals') return <Runs context={c} />;
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex gap-2 border-b px-4 py-2">
                <button className="soft" onClick={() => toggle(false)}>
                    Editor
                </button>
                <button className="soft" onClick={() => toggle(true)}>
                    Execution history
                </button>
            </div>
            {runs ? (
                <Runs context={c} />
            ) : (
                <div className="grid min-h-0 overflow-auto lg:grid-cols-[255px_1fr]">
                    <aside className="overflow-y-auto border-r p-4">
                        <input
                            placeholder="Find a step"
                            aria-label="Filter steps"
                            value={filter}
                            onChange={(e) => search(e.target.value)}
                        />
                        <div className="my-3 flex flex-wrap gap-2">
                            {(Object.keys(kinds) as Kind[])
                                .filter(
                                    (k) =>
                                        k !== 'manual' &&
                                        k.includes(filter.toLowerCase()),
                                )
                                .map((k) => (
                                    <button
                                        className="soft capitalize"
                                        key={k}
                                        draggable
                                        onDragStart={(e) =>
                                            e.dataTransfer.setData('step', k)
                                        }
                                        onClick={() => add(k)}
                                    >
                                        <Plus size={13} />
                                        {k}
                                    </button>
                                ))}
                        </div>
                        <p className="mb-6 text-xs text-muted-foreground">
                            Drop steps onto the canvas or tap to append. Each
                            tick processes one step per run. Test mode skips
                            effects and delays.
                        </p>
                        <h2 className="font-semibold">Saved workflows</h2>
                        {c.flows?.map((f) => (
                            <div key={f.id} className="my-3 border-t pt-3">
                                <button
                                    className="mb-2 text-left font-semibold underline"
                                    onClick={() => {
                                        select(f.id);
                                        rename(f.name);
                                        set(JSON.parse(f.draft) as Step[]);
                                        undo([]);
                                        redo([]);
                                    }}
                                >
                                    {f.name}
                                </button>
                                <p className="mb-2 text-xs">
                                    {f.published
                                        ? 'Version ' + f.published
                                        : 'Draft only'}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {[
                                        'test',
                                        ...(f.published
                                            ? f.enabled
                                                ? ['run', 'pause']
                                                : ['resume']
                                            : []),
                                    ].map((action) => (
                                        <button
                                            className="soft capitalize"
                                            key={action}
                                            onClick={() =>
                                                router.post(
                                                    runFlow(f.id).url,
                                                    {
                                                        action,
                                                        token: crypto.randomUUID(),
                                                    },
                                                    {
                                                        onSuccess: () =>
                                                            toast.success(
                                                                'Workflow updated',
                                                            ),
                                                        onError: errorToast,
                                                    },
                                                )
                                            }
                                        >
                                            {action}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </aside>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1 border-b p-3">
                            <input
                                className="!w-44"
                                value={name}
                                onChange={(e) => rename(e.target.value)}
                                aria-label="Workflow name"
                            />
                            <button
                                className="icon"
                                disabled={!past.length}
                                aria-label="Undo"
                                onClick={() => {
                                    redo([steps, ...future]);
                                    set(past.at(-1)!);
                                    undo(past.slice(0, -1));
                                }}
                            >
                                <Undo2 size={16} />
                            </button>
                            <button
                                className="icon"
                                disabled={!future.length}
                                aria-label="Redo"
                                onClick={() => {
                                    undo([...past, steps]);
                                    set(future[0]);
                                    redo(future.slice(1));
                                }}
                            >
                                <Redo2 size={16} />
                            </button>
                            <input
                                aria-label="Zoom"
                                type="range"
                                className="!w-24"
                                min={0.6}
                                max={1.4}
                                step={0.1}
                                value={zoom}
                                onChange={(e) => scale(Number(e.target.value))}
                            />
                            <button
                                className="soft"
                                onClick={() => save(false)}
                            >
                                Save draft
                            </button>
                            <button
                                className="primary"
                                onClick={() => save(true)}
                            >
                                <Play size={14} />
                                Publish
                            </button>
                        </div>
                        <div
                            className="h-[60dvh] overflow-auto p-5"
                            style={{
                                backgroundImage:
                                    'radial-gradient(#85969a55 1px,transparent 1px)',
                                backgroundSize: '17px 17px',
                            }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                const k = e.dataTransfer.getData(
                                    'step',
                                ) as Kind;
                                if (Object.hasOwn(kinds, k) && k !== 'manual')
                                    add(k);
                            }}
                        >
                            <div
                                className="mx-auto w-80 origin-top"
                                style={{ zoom }}
                            >
                                {steps.map((s, i) => {
                                    const Icon = kinds[s.type];
                                    return (
                                        <div key={s.id}>
                                            {i > 0 && (
                                                <div className="mx-auto h-7 w-px bg-teal-600" />
                                            )}
                                            <article className="rounded-xl border bg-[var(--surface)] p-3 shadow-sm">
                                                <div className="flex items-center gap-2">
                                                    <Icon size={17} />
                                                    <strong className="mr-auto capitalize">
                                                        {s.type}
                                                    </strong>
                                                    {i > 0 && (
                                                        <>
                                                            <GripVertical
                                                                size={13}
                                                            />
                                                            {[
                                                                [ArrowUp, 'Up'],
                                                                [
                                                                    ArrowDown,
                                                                    'Down',
                                                                ],
                                                                [
                                                                    Copy,
                                                                    'Duplicate',
                                                                ],
                                                                [
                                                                    Trash2,
                                                                    'Remove',
                                                                ],
                                                            ].map(
                                                                ([I, t], k) => (
                                                                    <button
                                                                        className="icon"
                                                                        key={String(
                                                                            t,
                                                                        )}
                                                                        aria-label={String(
                                                                            t,
                                                                        )}
                                                                        disabled={
                                                                            (k ===
                                                                                0 &&
                                                                                i ===
                                                                                    1) ||
                                                                            (k ===
                                                                                1 &&
                                                                                i ===
                                                                                    steps.length -
                                                                                        1)
                                                                        }
                                                                        onClick={() => {
                                                                            if (
                                                                                k <
                                                                                2
                                                                            )
                                                                                move(
                                                                                    i,
                                                                                    k
                                                                                        ? i +
                                                                                              1
                                                                                        : i -
                                                                                              1,
                                                                                );
                                                                            else if (
                                                                                k ===
                                                                                2
                                                                            )
                                                                                change(
                                                                                    [
                                                                                        ...steps,
                                                                                        node(
                                                                                            s.type,
                                                                                            s.value,
                                                                                        ),
                                                                                    ],
                                                                                );
                                                                            else
                                                                                change(
                                                                                    steps.filter(
                                                                                        (
                                                                                            x,
                                                                                        ) =>
                                                                                            x !==
                                                                                            s,
                                                                                    ),
                                                                                );
                                                                        }}
                                                                    >
                                                                        <I
                                                                            size={
                                                                                14
                                                                            }
                                                                        />
                                                                    </button>
                                                                ),
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                                {['task', 'delay'].includes(
                                                    s.type,
                                                ) && (
                                                    <label>
                                                        {s.type === 'task'
                                                            ? 'Task title'
                                                            : 'Delay in minutes'}
                                                        <input
                                                            value={s.value}
                                                            onChange={(e) =>
                                                                change(
                                                                    steps.map(
                                                                        (x) =>
                                                                            s ===
                                                                            x
                                                                                ? {
                                                                                      ...x,
                                                                                      value: e
                                                                                          .target
                                                                                          .value,
                                                                                  }
                                                                                : x,
                                                                    ),
                                                                )
                                                            }
                                                        />
                                                    </label>
                                                )}
                                            </article>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
