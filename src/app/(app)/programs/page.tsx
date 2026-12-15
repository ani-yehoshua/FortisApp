import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProgramCard } from "@/components/program-card";
import { ProgramEditor } from "@/components/program-editor";
import { ProgramEndPrompt } from "@/components/program-end-prompt";
import { SavePillHost } from "@/components/save-pill";
import { StopProgramButton } from "@/components/stop-program-button";
import { isAdmin } from "@/lib/admin";
import { dayDiff, formatShort } from "@/lib/date";
import { ProgressRing } from "@/components/progress-ring";
import { EmptyState, PlanArt } from "@/components/illustrations";
import { getUserToday } from "@/lib/user-today";

const EXERCISE_FIELDS =
    "id, name, category, primary_muscles, time_based, measurement, default_sets, default_rep_min, default_rep_max, variant_group, variant_label, grip, equipment";

export default async function ProgramsPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const todayISO = await getUserToday();
    const [{ data: programs }, { data: run }, admin] = await Promise.all([
        supabase
            .from("programs")
            .select(
                `id, name, description, difficulty, duration_unit, duration_count, program_days(id, position, name, is_rest, program_exercises(id, sort, sets, rep_min, rep_max, set_reps, superset_group, exercises(${EXERCISE_FIELDS})))`,
            )
            .order("name"),
        supabase
            .from("user_programs")
            .select("program_id, start_date, end_date")
            .eq("user_id", user.id)
            .maybeSingle(),
        isAdmin(supabase),
    ]);
    const all = programs ?? [];
    const active =
        run && run.end_date >= todayISO
            ? all.find(p => p.id === run.program_id)
            : undefined;

    // the exercise picker in the builder — only admins need the catalog
    const { data: catalog } = admin
        ? await supabase
              .from("exercises")
              .select(EXERCISE_FIELDS)
              .is("archived_at", null)
              .order("name")
        : { data: [] };

    return (
        <div className='flex flex-col gap-4'>
            <SavePillHost />
            <div>
                <h1 className='text-2xl font-bold'>Programs</h1>
                <p className='mt-1 text-sm text-text-muted'>
                    Pick a plan and a start date; every training day lands on
                    your calendar.
                </p>
            </div>

            <ProgramEndPrompt
                userId={user.id}
                todayISO={todayISO}
            />

            {active &&
                run &&
                (() => {
                    // how far through the run today is, by calendar days
                    const total = Math.max(
                        1,
                        dayDiff(run.start_date, run.end_date) + 1,
                    );
                    const done = Math.min(
                        total,
                        Math.max(0, dayDiff(run.start_date, todayISO) + 1),
                    );
                    return (
                        <section className='relative flex animate-rise items-center gap-4 overflow-hidden rounded-2xl bg-primary/15 p-4 ring-1 ring-primary/40'>
                            <ProgressRing
                                value={done / total}
                                size={56}>
                                {Math.round((done / total) * 100)}%
                            </ProgressRing>
                            <div className='min-w-0 flex-1'>
                                <div className='text-[11px] font-semibold uppercase tracking-wide text-accent'>
                                    Following
                                </div>
                                <Link
                                    href={`/programs/${active.id}`}
                                    className='block truncate font-semibold hover:underline'>
                                    {active.name}
                                </Link>
                                <div className='text-xs text-text-muted'>
                                    {formatShort(run.start_date)} –{" "}
                                    {formatShort(run.end_date)}
                                </div>
                            </div>
                            <StopProgramButton label='Stop' />
                        </section>
                    );
                })()}

            {admin && (
                <ProgramEditor
                    programs={
                        all as Parameters<typeof ProgramEditor>[0]["programs"]
                    }
                    catalog={catalog ?? []}
                />
            )}

            {all.length === 0 ? (
                <EmptyState
                    art={<PlanArt />}
                    title='No programs yet'>
                    {admin
                        ? "Use “Manage programs” above to build one."
                        : "Check back soon."}
                </EmptyState>
            ) : (
                <section className='stagger flex flex-col gap-3'>
                    {all.map(p => (
                        <ProgramCard
                            key={p.id}
                            program={p}
                        />
                    ))}
                </section>
            )}
        </div>
    );
}
