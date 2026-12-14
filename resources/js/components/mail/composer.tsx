import { Clock3, Paperclip, Send, Trash2 } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { compose } from '@/routes';
import { Modal, Sender, Zones, go, post } from './core';
import type { Context, Editor } from './core';
export default function Composer({
    context,
    editor,
    close,
}: {
    context: Context;
    editor: Editor;
    close: () => void;
}) {
    const { row } = editor;
    const editing = Boolean(row && row.status !== 'draft');
    const [token] = useState(() => row?.token ?? crypto.randomUUID());
    const [later, setLater] = useState(editing);
    const [account, setAccount] = useState(
        editor.account ||
            row?.mail_account_id ||
            context.account ||
            context.accounts.find((a) => a.enabled)?.id,
    );
    const [files, setFiles] = useState(row?.attachments ?? []);
    const [clear, setClear] = useState(false);
    const [pending, setPending] = useState(false);
    const [status, setStatus] = useState('');
    const [cc, setCc] = useState(
        Boolean(
            editor.cc ||
            row?.recipients?.cc.length ||
            row?.recipients?.bcc.length,
        ),
    );
    const revision = useRef(row?.revision ?? 0);
    const form = useRef<HTMLFormElement>(null);
    const timer = useRef<number>(0);
    const saves = useRef(Promise.resolve());
    useEffect(() => () => window.clearTimeout(timer.current), []);
    function save(mode: string, exit = false) {
        window.clearTimeout(timer.current);
        if (!form.current || pending) return;
        const data = new FormData(form.current);
        if (!data.get('account')) {
            setStatus('Select a sender to save.');
            return;
        }
        if (
            !form.current.querySelector<HTMLInputElement>('input[type=file]')
                ?.files?.length
        )
            data.delete('files[]');
        data.set('mode', mode);
        data.set('token', token);
        if (editor.reply) data.set('reply', String(editor.reply));
        if (clear) data.set('clear_files', '1');
        if (exit) setPending(true);
        setStatus('Saving…');
        saves.current = saves.current.then(async () => {
            data.set('revision', String(revision.current));
            try {
                const result = await post<{
                    revision: number;
                    files: string[];
                }>(compose.url(), data);
                revision.current = result.revision;
                setFiles(result.files);
                setClear(false);
                setStatus('Draft saved');
                if (exit) {
                    toast.success(
                        mode === 'draft'
                            ? 'Draft saved'
                            : context.live
                              ? 'Scheduled for processing'
                              : 'Scheduled in simulation mode',
                    );
                    close();
                    go(mode === 'draft' ? 'drafts' : 'scheduled');
                }
            } catch (error) {
                setPending(false);
                setStatus(
                    error instanceof Error ? error.message : 'Could not save.',
                );
            }
        });
    }
    function change() {
        window.clearTimeout(timer.current);
        if (
            form.current?.querySelector<HTMLInputElement>('input[type=file]')
                ?.files?.length
        ) {
            setStatus('Save the draft to upload attachments.');
            return;
        }
        if (!editing) {
            setStatus('Unsaved changes');
            timer.current = window.setTimeout(() => save('draft'), 1100);
        }
    }
    return (
        <Modal
            wide
            title={
                editing
                    ? 'Edit scheduled email'
                    : row
                      ? 'Edit draft'
                      : 'New message'
            }
            close={() => {
                if (
                    !pending &&
                    (!status ||
                        status === 'Draft saved' ||
                        window.confirm(
                            'Close without saving the latest changes?',
                        ))
                )
                    close();
            }}
        >
            <form
                className="grid min-w-0 gap-3"
                ref={form}
                onChange={change}
                onSubmit={(e) => {
                    e.preventDefault();
                    save(later ? 'later' : 'now', true);
                }}
            >
                <fieldset disabled={pending} className="grid min-w-0 gap-3">
                    <label
                        className="line"
                        onChange={(e) =>
                            setAccount(
                                Number(
                                    e.currentTarget.querySelector('select')
                                        ?.value,
                                ),
                            )
                        }
                    >
                        From
                        <Sender id={account} accounts={context.accounts} />
                    </label>
                    <label className="line">
                        To
                        <input
                            name="to"
                            required
                            defaultValue={
                                editor.to ?? row?.recipients?.to.join(', ')
                            }
                            placeholder="name@example.com"
                        />
                        <button
                            type="button"
                            className="text-xs whitespace-nowrap"
                            onClick={() => setCc(!cc)}
                        >
                            Cc / Bcc
                        </button>
                    </label>
                    {(['cc', 'bcc'] as const).map((k) => (
                        <label className={cc ? 'line' : 'hidden'} key={k}>
                            {k === 'cc' ? 'Cc' : 'Bcc'}
                            <input
                                name={k}
                                defaultValue={
                                    (k === 'cc' ? editor.cc : undefined) ??
                                    row?.recipients?.[k].join(', ')
                                }
                            />
                        </label>
                    ))}
                    <input
                        name="subject"
                        placeholder="Subject"
                        aria-label="Subject"
                        required
                        defaultValue={editor.subject ?? row?.subject ?? ''}
                    />
                    <textarea
                        name="body"
                        required
                        aria-label="Message"
                        defaultValue={editor.body ?? row?.body ?? ''}
                        placeholder="Write your message…"
                        rows={7}
                    />
                    {context.accounts.find((a) => a.id === account)
                        ?.signature && (
                        <small className="whitespace-pre-line text-muted-foreground">
                            {
                                context.accounts.find((a) => a.id === account)
                                    ?.signature
                            }
                        </small>
                    )}
                    {files.length > 0 && (
                        <div className="flex items-center gap-2 text-xs">
                            {files.join(', ')}
                            <button
                                type="button"
                                aria-label="Remove all files"
                                onClick={() => {
                                    setFiles([]);
                                    setClear(true);
                                }}
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    )}
                    <label className="flex items-center gap-2 text-xs">
                        <Paperclip size={16} />
                        <input
                            aria-label="Attachments"
                            name="files[]"
                            type="file"
                            multiple
                            className="min-w-0 file:mr-2 file:font-semibold"
                            onChange={() => window.clearTimeout(timer.current)}
                        />
                    </label>
                    <div
                        className={
                            later
                                ? 'grid gap-2 rounded-xl bg-accent p-3 sm:grid-cols-2'
                                : 'hidden'
                        }
                    >
                        <label>
                            Local send time
                            <input
                                type="datetime-local"
                                name="when"
                                required={later}
                                defaultValue={row?.local ?? ''}
                            />
                        </label>
                        <label>
                            Time zone
                            <Zones value={row?.timezone} />
                        </label>
                    </div>
                    <div
                        role="status"
                        className="text-xs text-muted-foreground"
                    >
                        {status ||
                            (!context.live
                                ? 'Simulation mode · No email will leave this workspace.'
                                : 'The server processes mail on its next cron run.')}
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {!editing && (
                            <button
                                type="button"
                                className="soft mr-auto"
                                onClick={() => save('draft', true)}
                            >
                                Save draft
                            </button>
                        )}
                        {!editing && (
                            <button
                                type="button"
                                className="soft"
                                onClick={() => setLater(!later)}
                            >
                                <Clock3 size={16} />
                                {later ? 'Send now instead' : 'Send later'}
                            </button>
                        )}
                        <button className="primary">
                            <Send size={16} />
                            {later
                                ? 'Schedule'
                                : context.live
                                  ? 'Send'
                                  : 'Simulate'}
                        </button>
                    </div>
                </fieldset>
            </form>
        </Modal>
    );
}
