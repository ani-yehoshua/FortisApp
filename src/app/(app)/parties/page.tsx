import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PartyActions } from "@/components/party-actions";
import { EmptyState, PartyArt } from "@/components/illustrations";

export default async function PartiesPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>;
}) {
    const { error } = await searchParams;
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: memberships } = await supabase
        .from("party_members")
        .select("role, parties(id, name)")
        .eq("user_id", user.id);

    const parties = (memberships ?? []).flatMap(m =>
        m.parties ? [{ ...m.parties, role: m.role }] : [],
    );

    return (
        <div className='flex flex-col gap-5'>
            <div>
                <h1 className='text-2xl font-bold'>Parties</h1>
                <p className='mt-1 text-sm text-text-muted'>
                    Plan sessions together; everyone logs their own sets.
                </p>
            </div>

            {parties.length > 0 ? (
                <ul className='stagger flex flex-col gap-2'>
                    {parties.map(p => (
                        <li key={p.id}>
                            <Link
                                href={`/parties/${p.id}`}
                                className='group flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-sm shadow-black/[0.03] hover:border-primary/60'>
                                <span className='grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/15 text-sm font-bold uppercase text-accent'>
                                    {p.name.trim()[0] ?? "?"}
                                </span>
                                <span className='min-w-0 flex-1'>
                                    <span className='block truncate font-semibold'>
                                        {p.name}
                                    </span>
                                    <span className='block text-xs text-text-muted'>
                                        {p.role === "owner"
                                            ? "You own this party"
                                            : "Member"}
                                    </span>
                                </span>
                                <span
                                    aria-hidden
                                    className='text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text'>
                                    →
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    art={<PartyArt />}
                    title='No parties yet'>
                    Create one and share the code, or join a friend&apos;s with
                    theirs.
                </EmptyState>
            )}

            <PartyActions joinError={error === "join"} />
        </div>
    );
}
