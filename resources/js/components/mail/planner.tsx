import { Form, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { calendarFile, dashboard, planItem, removeItem } from '@/routes';
import { Modal, Zones, errorToast, localDate } from './core';
import type { Context } from './core';
type Item = {
    id: number;
    title: string;
    display: string;
    occurrence: string;
    local: string;
    timezone: string;
    repeat: string;
    minutes: number;
    location: string;
    description: string;
    done: boolean;
    all_day: boolean;
    remind: number;
    utc: string;
};
function move(day: string, days: number) {
    const d = new Date(day + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
export default function Planner({
    context: c,
}: {
    context: Context & { items?: Item[]; date?: string };
}) {
    const tasks = c.view === 'tasks';
    const [mode, change] = useState(tasks ? 'Agenda' : 'Month');
    const [editing, edit] = useState<Partial<Item>>();
    const date = c.date ?? localDate(),
        first = date.slice(0, 7) + '-01';
    const length = mode === 'Month' ? 42 : mode === 'Week' ? 7 : 1;
    const base = mode === 'Month' ? first : date;
    const start =
        mode === 'Day'
            ? date
            : move(base, -((new Date(base).getUTCDay() + 6) % 7));
    const items = c.items ?? [];
    function visit(direction: number) {
        const next = new Date(first);
        next.setUTCMonth(next.getUTCMonth() + direction);
        router.get(
            dashboard.url(),
            {
                view: c.view,
                date: !direction
                    ? localDate()
                    : ['Day', 'Week'].includes(mode)
                      ? move(date, direction * length)
                      : next.toISOString().slice(0, 10),
            },
            { preserveState: true },
        );
    }
    function remove(skip = false) {
        if (
            editing?.id &&
            window.confirm(
                skip ? 'Skip this occurrence?' : 'Delete this entire item?',
            )
        )
            router.delete(removeItem(editing.id).url, {
                data: skip ? { skip: editing.occurrence } : {},
                onSuccess: () => edit(undefined),
                onError: errorToast,
            });
    }
    return (
        <div className="pane">
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <button
                    className="icon"
                    aria-label="Previous period"
                    onClick={() => visit(-1)}
                >
                    <ChevronLeft size={18} />
                </button>
                <strong>
                    {new Date(date).toLocaleDateString('en-GB', {
                        month: 'long',
                        year: 'numeric',
                        timeZone: 'UTC',
                    })}
                </strong>
                <button
                    className="icon"
                    aria-label="Next period"
                    onClick={() => visit(1)}
                >
                    <ChevronRight size={18} />
                </button>
                <button className="soft" onClick={() => visit(0)}>
                    Today
                </button>
                <select
                    className="!w-auto"
                    aria-label="View"
                    value={mode}
                    onChange={(e) => change(e.target.value)}
                >
                    {['Month', 'Week', 'Day', 'Agenda'].map((m) => (
                        <option key={m}>{m}</option>
                    ))}
                </select>
                <button
                    className="primary ml-auto"
                    onClick={() => edit({ local: date + 'T09:00' })}
                >
                    <Plus size={16} />
                    New {tasks ? 'task' : 'event'}
                </button>
            </div>
            <p className="mb-4 text-xs text-muted-foreground">
                Asia/Colombo · Local calendar
            </p>
            {mode === 'Agenda' ? (
                <div>
                    {!items.some((i) =>
                        i.display.startsWith(date.slice(0, 7)),
                    ) && <p className="panel">No items this month.</p>}
                    {items
                        .filter((i) => i.display.startsWith(date.slice(0, 7)))
                        .map((i) => (
                            <button
                                className="panel block w-full text-left"
                                key={i.id + i.display}
                                onClick={() => edit(i)}
                            >
                                <span className="tag mr-3">
                                    {i.display.replace('T', ' ')}
                                </span>
                                <strong
                                    className={i.done ? 'line-through' : ''}
                                >
                                    {i.title}
                                </strong>{' '}
                                {i.location}
                            </button>
                        ))}
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <div
                        className={
                            'grid overflow-hidden rounded-xl border ' +
                            (length > 1
                                ? 'min-w-[570px] grid-cols-7'
                                : 'grid-cols-1')
                        }
                    >
                        {Array.from({ length }, (_, index) => {
                            const day = move(start, index);
                            return (
                                <section
                                    key={day}
                                    className={
                                        'min-h-24 min-w-0 border-r border-b p-1 ' +
                                        (day === localDate()
                                            ? 'bg-teal-500/10'
                                            : '')
                                    }
                                >
                                    <button
                                        className={
                                            'w-full p-1 text-left text-xs font-medium ' +
                                            (day.slice(0, 7) !==
                                            date.slice(0, 7)
                                                ? 'opacity-55'
                                                : '')
                                        }
                                        onClick={() =>
                                            edit({ local: day + 'T09:00' })
                                        }
                                    >
                                        {new Date(day).toLocaleDateString(
                                            'en-GB',
                                            {
                                                weekday: 'short',
                                                day: 'numeric',
                                                timeZone: 'UTC',
                                            },
                                        )}
                                    </button>
                                    {items
                                        .filter((i) =>
                                            i.display.startsWith(day),
                                        )
                                        .map((i) => (
                                            <button
                                                title={i.title}
                                                className="mb-1 block w-full truncate rounded-md bg-[var(--tint)] px-2 py-1 text-left text-xs text-[var(--accent-ink)]"
                                                key={i.id}
                                                onClick={() => edit(i)}
                                            >
                                                {i.all_day
                                                    ? ''
                                                    : i.display.slice(11) + ' '}
                                                {i.title}
                                            </button>
                                        ))}
                                </section>
                            );
                        })}
                    </div>
                </div>
            )}
            {!tasks && (
                <Form
                    {...planItem.form()}
                    className="mt-6 flex flex-wrap items-center gap-3"
                    onError={errorToast}
                >
                    <input
                        type="file"
                        name="ics"
                        required
                        accept=".ics"
                        aria-label="Calendar import"
                    />
                    <button className="soft">Import UTC event</button>
                </Form>
            )}
            {editing && (
                <Modal
                    title={
                        (editing.id ? 'Edit ' : 'New ') +
                        (tasks ? 'task' : 'event')
                    }
                    close={() => edit(undefined)}
                >
                    <Form
                        {...planItem.form()}
                        className="grid gap-3"
                        onError={errorToast}
                        onSuccess={() => edit(undefined)}
                    >
                        <input type="hidden" name="kind" value={c.view} />
                        <input
                            type="hidden"
                            name="id"
                            value={editing.id ?? ''}
                        />
                        <label>
                            Title
                            <input
                                name="title"
                                required
                                defaultValue={editing.title}
                            />
                        </label>
                        <label>
                            {tasks ? 'Due date' : 'Starts'}
                            <input
                                name="when"
                                required
                                type="datetime-local"
                                defaultValue={editing.local}
                            />
                        </label>
                        <Zones value={editing.timezone} />
                        <div className="grid grid-cols-2 gap-2">
                            <label>
                                Duration in minutes
                                <input
                                    name="minutes"
                                    type="number"
                                    min={1}
                                    max={1440}
                                    defaultValue={editing.minutes ?? 60}
                                />
                            </label>
                            <label>
                                Repeat
                                <select
                                    name="repeat"
                                    defaultValue={editing.repeat ?? 'none'}
                                >
                                    <option value="none">Once</option>
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </label>
                        </div>
                        <label>
                            <input
                                type="hidden"
                                name={tasks ? 'done' : 'all_day'}
                                value="0"
                            />
                            <input
                                name={tasks ? 'done' : 'all_day'}
                                type="checkbox"
                                value="1"
                                defaultChecked={Boolean(
                                    tasks ? editing.done : editing.all_day,
                                )}
                            />{' '}
                            {tasks ? 'Completed' : 'All day'}
                        </label>
                        <input
                            name="location"
                            placeholder="Location"
                            aria-label="Location"
                            defaultValue={editing.location ?? ''}
                        />
                        <textarea
                            name="description"
                            placeholder="Notes"
                            aria-label="Notes"
                            defaultValue={editing.description ?? ''}
                        />
                        <label>
                            In-app reminder
                            <select
                                name="remind"
                                defaultValue={editing.remind ?? ''}
                            >
                                <option value="">None</option>
                                <option value="15">15 minutes before</option>
                                <option value="60">1 hour before</option>
                                <option value="1440">1 day before</option>
                            </select>
                        </label>
                        <button className="primary">
                            Save{' '}
                            {editing.repeat && editing.repeat !== 'none'
                                ? 'series'
                                : ''}
                        </button>
                        {editing.id && (
                            <div className="flex flex-wrap gap-2">
                                <a
                                    href={calendarFile.url(editing.id)}
                                    className="soft"
                                >
                                    Export ICS
                                </a>
                                {editing.repeat !== 'none' && (
                                    <button
                                        type="button"
                                        className="soft"
                                        onClick={() => remove(true)}
                                    >
                                        Skip {editing.occurrence}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="soft"
                                    onClick={() => remove()}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </Form>
                </Modal>
            )}
        </div>
    );
}
