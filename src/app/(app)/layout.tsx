import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NavBar } from "@/components/nav-bar";
import { AppTour } from "@/components/app-tour";
import { SubmitFeedback } from "@/components/submit-feedback";
import { LogoMark, Wordmark } from "@/components/wordmark";

export default async function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, onboarded_at")
        .eq("id", user.id)
        .single();

    if (!profile?.onboarded_at) redirect("/onboarding");

    return (
        <div className='mx-auto flex min-h-dvh w-full max-w-2xl flex-col'>
            <header className='sticky top-0 z-10 flex items-center justify-between bg-bg/80 px-4 py-3 backdrop-blur-xl'>
                <Link
                    href='/'
                    className='flex items-center gap-2 text-2xl leading-8'>
                    <LogoMark className='h-8 w-auto' />
                    <Wordmark />
                </Link>
                <div className='flex items-center gap-2'>
                    <SubmitFeedback
                        defaultEmail={user.email ?? ""}
                        className='rounded-full px-3 py-1.5 text-xs text-text-muted hover:bg-surface hover:text-text'
                    />
                    <Link
                        href='/account'
                        title={profile?.display_name || "Account"}
                        aria-label='Account'
                        className='grid h-8 w-8 place-items-center rounded-full bg-surface-2 text-sm font-semibold uppercase hover:ring-2 hover:ring-primary'>
                        {(profile?.display_name || user.email || "?").trim()[0]}
                    </Link>
                </div>
            </header>

            <main className='flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-3'>
                {children}
            </main>

            <NavBar />
            <AppTour />
        </div>
    );
}
