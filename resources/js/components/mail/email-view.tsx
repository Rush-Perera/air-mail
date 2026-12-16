import { useEffect, useMemo, useRef, useState } from 'react';
import { emailDocument } from './email-document';
import type { Preview } from './email-document';

export default function EmailView({ preview }: { preview: Preview }) {
    const [plain, setPlain] = useState(false);
    const [remote, setRemote] = useState(false);
    const frame = useRef<HTMLIFrameElement>(null);
    const doc = useMemo(() => emailDocument(preview, remote), [preview, remote]);
    useEffect(() => {
        const el = frame.current;
        if (!el) return;
        let observer: ResizeObserver | undefined;
        const measure = () => {
            observer?.disconnect();
            const body = el.contentDocument?.body;
            if (!body) return;
            const resize = () => {
                el.style.height = Math.min(32000, Math.max(72, Math.ceil(body.getBoundingClientRect().height) + 4)) + 'px';
            };
            observer = new ResizeObserver(resize);
            observer.observe(body);
            resize();
        };
        el.addEventListener('load', measure);
        measure();
        return () => {
            el.removeEventListener('load', measure);
            observer?.disconnect();
        };
    }, [doc, plain]);

    if (doc.empty) return <>{preview.body}</>;
    return (
        <div className="min-w-0 whitespace-normal">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                {doc.remote && !plain && (
                    <button type="button" className="soft" aria-pressed={remote}
                        title="Loading external images may let the sender know you opened this email."
                        onClick={() => setRemote(!remote)}>
                        {remote ? 'Hide external images' : 'Show external images'}
                    </button>
                )}
                <button type="button" className="soft ml-auto" onClick={() => setPlain(!plain)}>
                    {plain ? 'Formatted message' : 'Plain text'}
                </button>
                {doc.remote && !plain && !remote && (
                    <span className="w-full text-muted-foreground">
                        External images are hidden because they can report when you open this email.
                    </span>
                )}
            </div>
            {plain ? <div className="whitespace-pre-wrap">{preview.body}</div> : (
                <iframe ref={frame} title="Formatted email" className="block w-full rounded-xl border bg-white"
                    sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                    referrerPolicy="no-referrer" srcDoc={doc.srcDoc} />
            )}
        </div>
    );
}
