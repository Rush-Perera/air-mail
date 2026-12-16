import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { dashboard } from '@/routes';

export type Account = {
    id: number;
    name: string;
    email: string;
    enabled: boolean;
    ai_allowed: boolean;
    signature?: string;
    smtp_host: string;
    smtp_port: number;
    imap_host?: string;
    tested_at?: string;
    synced_at?: string;
    sync_error?: string;
    hourly_limit: number;
    start_hour: number;
    end_hour: number;
};
export type Row = {
    id: number;
    token?: string;
    mail_account_id: number;
    revision: number;
    subject: string;
    body: string;
    body_html?: string | null;
    attachments?: string[];
    recipients?: Record<string, string[]>;
    status?: string;
    sandbox?: boolean;
    local?: string;
    timezone: string;
    detail?: string;
    updated_at?: string;
    received_at?: string;
    sender?: string;
    sender_name?: string;
    unread?: boolean;
    starred?: boolean;
    copies?: string;
    message_id?: string;
    reply_id?: string;
    campaign_id?: number;
};
export type Context = {
    reminders?: string[];
    unread: number;
    filter?: string;
    view: string;
    accounts: Account[];
    account: number;
    q: string;
    hosts: string[];
    live: boolean;
    counts: Record<string, number>;
    rows?: {
        data: Row[];
        current_page: number;
        last_page: number;
        total: number;
    };
    health?: {
        clock?: { last_run: string; last_success: string };
        depth: number;
        overdue: number;
        cost: number;
    };
};
export type Editor = {
    row?: Row;
    reply?: number;
    account?: number;
    subject?: string;
    body?: string;
    to?: string;
    cc?: string;
};
export function Modal({
    title,
    close,
    children,
    wide = false,
}: {
    title: string;
    close: () => void;
    children: ReactNode;
    wide?: boolean;
}) {
    return (
        <Dialog
            open
            onOpenChange={(v) => {
                if (!v) close();
            }}
        >
            <DialogContent
                className={
                    'air grid max-h-[93dvh] gap-4 overflow-y-auto rounded-2xl p-5 sm:p-7 ' +
                    (wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')
                }
                onInteractOutside={(e) => e.preventDefault()}
            >
                <DialogTitle className="pr-6 text-xl tracking-tight">
                    {title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                    {title}
                </DialogDescription>
                {children}
            </DialogContent>
        </Dialog>
    );
}
export function go(view: string, account = 0, q = '', page = 1, filter = '') {
    router.get(
        dashboard.url(),
        { view, account, q, page, filter },
        { preserveState: false },
    );
}
export const errorToast = (errors: Record<string, string>) =>
    toast.error(Object.values(errors)[0] || 'Check your changes.');
export const zone = 'Asia/Colombo';
export function Zones({ value = zone }: { value?: string }) {
    return (
        <select aria-label="Time zone" name="timezone" defaultValue={value}>
            {Array.from(
                new Set([zone, 'UTC', ...Intl.supportedValuesOf('timeZone')]),
            ).map((t) => (
                <option key={t}>{t}</option>
            ))}
        </select>
    );
}
export function Sender({ accounts, id }: { accounts: Account[]; id?: number }) {
    return (
        <select
            aria-label="From"
            name="account"
            required
            defaultValue={id || ''}
        >
            <option value="" disabled>
                Choose a sender
            </option>
            {accounts
                .filter((a) => a.enabled)
                .map((a) => (
                    <option key={a.id} value={a.id}>
                        {a.email}
                    </option>
                ))}
        </select>
    );
}
export function localDate(date = new Date()) {
    return new Intl.DateTimeFormat('sv-SE', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}
export function time(value?: string) {
    return value
        ? new Date(
              value.includes('T') ? value : value.replace(' ', 'T') + 'Z',
          ).toLocaleString('en-GB', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: zone,
          })
        : 'Never';
}
export async function post<T>(url: string, data: FormData): Promise<T> {
    const token = document.cookie
        .split('; ')
        .find((c) => c.startsWith('XSRF-TOKEN='))
        ?.slice(11);
    const res = await fetch(url, {
        method: 'POST',
        body: data,
        headers: {
            'X-XSRF-TOKEN': decodeURIComponent(token ?? ''),
            Accept: 'application/json',
        },
    });
    const json = (await res.json()) as {
        message?: string;
        errors?: Record<string, string[]>;
    };
    if (!res.ok)
        throw new Error(
            Object.values(json.errors ?? {})[0]?.[0] ||
                json.message ||
                'Unable to save. Refresh and check again.',
        );
    return json as T;
}
