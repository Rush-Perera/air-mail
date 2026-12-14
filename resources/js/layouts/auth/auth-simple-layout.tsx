import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { Brand, Horizon } from '@/components/airmark';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="grid min-h-svh bg-[#f9faf7] p-3 text-[#152f32] lg:grid-cols-[1.04fr_1fr] lg:p-5 dark:bg-[#101a1d] dark:text-white">
            <section className="flex flex-col px-5 py-5 sm:px-12 lg:px-[10%]">
                <Link className="self-start" href={home()}>
                    <Brand />
                </Link>
                <div className="mx-auto my-auto w-full max-w-[374px] py-10 [&_button]:h-11 [&_button]:rounded-xl [&_input]:h-12 [&_input]:rounded-xl [&_input]:bg-white [&_input]:px-4 dark:[&_input]:bg-white/5">
                    <h1 className="mb-2 text-[38px] leading-tight font-semibold tracking-[-.05em]">
                        {title}
                    </h1>
                    <p className="mb-8 text-[15px] text-muted-foreground">
                        {description}
                    </p>
                    {children}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck size={15} /> Private workspace
                </div>
            </section>
            <aside className="relative hidden overflow-hidden rounded-[28px] lg:block">
                <div className="absolute inset-0">
                    <Horizon />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08282e]/75 to-transparent px-[9%] pt-28 pb-[9%] text-white">
                    <p className="text-[clamp(30px,3.5vw,64px)] leading-none tracking-[-.045em]">
                        Right on <em className="font-serif">time.</em>
                    </p>
                    <p className="mt-3 text-[15px] opacity-85">
                        Schedule mail for any time zone, even while you’re
                        offline.
                    </p>
                </div>
            </aside>
        </main>
    );
}
