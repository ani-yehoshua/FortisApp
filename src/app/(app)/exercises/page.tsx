import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
    deleteExercise,
    dismissExerciseRequest,
    requestExercise,
    setExerciseArchived,
} from "@/app/actions";
import {
    CATEGORY_DOT,
    CATEGORY_LABEL,
    CATEGORY_ORDER,
    muscleList,
} from "@/lib/labels";
import { ExerciseDetailBody } from "@/components/exercise-detail";
import { FavoriteHeart } from "@/components/favorite-heart";
import { ExercisePrefForm } from "@/components/exercise-pref-form";
import { ExerciseForm } from "@/components/exercise-form";
import { ExerciseSearch } from "@/components/exercise-search";
import { GroupedExerciseList } from "@/components/grouped-exercise-list";
import { SavePillHost } from "@/components/save-pill";
import { SubmitButton } from "@/components/submit-button";
import { recommendedReps, isCompound, type Goal } from "@/lib/targets";
import { isAdmin } from "@/lib/admin";
import { formatShort } from "@/lib/date";
import { fetchOneRmHistory } from "@/lib/one-rm-history";
import { distanceUnitLabel, unitLabel, type Unit } from "@/lib/units";
import type { Enums } from "@/lib/supabase/database.types";

const inp = "rounded-lg border border-border bg-surface px-3 py-2 text-sm";
const archiveBtn =
    "rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300";
const deleteBtn =
    "rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300";
const neutralBtn =
    "rounded-md border border-border px-2.5 py-1 text-xs hover:bg-surface disabled:opacity-50";

export default async function ExercisesPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const admin = await isAdmin(supabase);

    const [
        { data: allExercises },
        { data: prefRows },
        { data: constants },
        { data: requests },
        { data: profile },
    ] = await Promise.all([
        supabase
            .from("exercises")
            .select(
                "id, name, category, primary_muscles, secondary_muscles, howto_text, media_url, default_sets, default_rep_min, default_rep_max, default_distance, measurement, time_based, weighted, created_by, archived_at, variant_group, variant_label, grip, equipment",
            )
            .order("category")
            .order("name"),
        supabase
            .from("user_exercise_prefs")
            .select(
                "exercise_id, default_sets, default_rep_min, default_rep_max, default_weight, default_1rm, default_distance, default_log_mode",
            )
            .eq("user_id", user.id),
        supabase
            .from("user_constants")
            .select("primary_goal")
            .eq("user_id", user.id)
            .maybeSingle(),
        supabase
            .from("exercise_requests")
            .select("id, name, note, status, created_at")
            .eq("status", "open")
            .order("created_at", { ascending: false }),
        supabase
            .from("profiles")
            .select("units, distance_unit")
            .eq("id", user.id)
            .maybeSingle(),
    ]);

    const [oneRms, { data: favoriteRows }] = await Promise.all([
        fetchOneRmHistory(supabase, user.id),
        supabase
            .from("user_favorite_exercises")
            .select("exercise_id")
            .eq("user_id", user.id),
    ]);
    const favoriteIds = new Set((favoriteRows ?? []).map(f => f.exercise_id));
    const exercises = (allExercises ?? []).filter(e => !e.archived_at);
    const archived = admin
        ? (allExercises ?? []).filter(e => e.archived_at)
        : [];

    const prefs = new Map((prefRows ?? []).map(p => [p.exercise_id, p]));
    const goal = (constants?.primary_goal as Goal) ?? null;

    type Ex = (typeof exercises)[number];
    const favorites = exercises.filter(e => favoriteIds.has(e.id));
    const grouped = new Map<Enums<"muscle_category">, Ex[]>();
    for (const e of exercises) {
        const arr = grouped.get(e.category) ?? [];
        arr.push(e);
        grouped.set(e.category, arr);
    }

    const categories = [...CATEGORY_ORDER]
        .filter(c => grouped.has(c))
        .sort((a, b) => CATEGORY_LABEL[a].localeCompare(CATEGORY_LABEL[b]));

    // one exercise row, shared by Favorites and the full list
    const renderExercise = (e: Ex, label: string | null) => (
        <li
            key={e.id}
            data-exercise-name={e.name}
            data-equipment={e.equipment ?? "none"}>
            <details className='group'>
                {/* a row that reads as tappable: name over muscles, a
                    chevron that turns when it opens */}
                <summary className='flex cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface group-open:bg-surface'>
                    <span className='min-w-0 flex-1'>
                        <span className='block text-sm font-medium'>
                            {label ?? e.name}
                        </span>
                        <span className='block truncate text-xs text-text-muted'>
                            {muscleList(e.primary_muscles)}
                        </span>
                    </span>
                    <FavoriteHeart
                        exerciseId={e.id}
                        initial={favoriteIds.has(e.id)}
                        className='p-1'
                    />
                    <span
                        aria-hidden
                        className='grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-text-muted transition-transform group-open:rotate-90 group-hover:text-text'>
                        <svg
                            viewBox='0 0 16 16'
                            className='h-3.5 w-3.5'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'>
                            <path d='M6 3.5L10.5 8 6 12.5' />
                        </svg>
                    </span>
                </summary>
                <div className='mx-1 mb-2 mt-1 animate-drop-in rounded-xl border border-border px-3 py-3'>
                    <ExerciseDetailBody ex={e} />
                    {(() => {
                        const tested = oneRms.filter(
                            r => r.exerciseId === e.id,
                        );
                        if (!tested.length) return null;
                        const u = unitLabel((profile?.units as Unit) ?? "lb");
                        return (
                            <div className='mt-3 rounded-lg bg-surface p-3 text-xs'>
                                <div className='mb-1 font-medium'>
                                    Tested 1RMs
                                </div>
                                <ul className='flex flex-col gap-0.5 text-text-muted'>
                                    {tested.map(t => (
                                        <li
                                            key={t.date}
                                            className='flex justify-between'>
                                            <span>{formatShort(t.date)}</span>
                                            <span className='tabular-nums text-text'>
                                                {t.weight} {u}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })()}
                    {(() => {
                        const [rMin, rMax] = recommendedReps(
                            goal,
                            isCompound(e),
                        );
                        const p = prefs.get(e.id) ?? null;
                        return (
                            <ExercisePrefForm
                                // remount when the saved pref changes (e.g. via the
                                // day page's "Set default") so stale client state
                                // from an earlier navigation doesn't stick around
                                key={`${e.id}:${p?.default_sets ?? ""}:${p?.default_rep_min ?? ""}:${p?.default_rep_max ?? ""}:${p?.default_weight ?? ""}:${p?.default_1rm ?? ""}:${p?.default_distance ?? ""}:${p?.default_log_mode ?? ""}`}
                                exerciseId={e.id}
                                pref={p}
                                // what you'd get with no personal default:
                                // the exercise's own catalog default first,
                                // goal suggestion only if it has none
                                fallback={{
                                    sets: e.default_sets ?? 2,
                                    repMin: e.default_rep_min ?? rMin,
                                    repMax: e.default_rep_max ?? rMax,
                                }}
                                timeBased={e.time_based}
                                weighted={e.weighted}
                                measurement={e.measurement}
                                units={(profile?.units as Unit) ?? "lb"}
                                distanceUnit={distanceUnitLabel(
                                    profile?.distance_unit,
                                )}
                            />
                        );
                    })()}
                    {admin && (
                        <div className='mt-3 border-t border-border pt-3'>
                            <details>
                                <summary className='cursor-pointer text-xs font-medium text-text-muted'>
                                    Edit exercise
                                </summary>
                                <div className='mt-3'>
                                    <ExerciseForm exercise={e} />
                                </div>
                            </details>
                            <div className='mt-3 flex gap-2'>
                                <form action={setExerciseArchived}>
                                    <input
                                        type='hidden'
                                        name='exercise_id'
                                        value={e.id}
                                    />
                                    <input
                                        type='hidden'
                                        name='archived'
                                        value='true'
                                    />
                                    <SubmitButton
                                        pendingText='…'
                                        className={archiveBtn}>
                                        Archive
                                    </SubmitButton>
                                </form>
                                <form action={deleteExercise}>
                                    <input
                                        type='hidden'
                                        name='exercise_id'
                                        value={e.id}
                                    />
                                    <SubmitButton
                                        pendingText='…'
                                        className={deleteBtn}>
                                        Delete
                                    </SubmitButton>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </details>
        </li>
    );

    return (
        <div className='flex flex-col gap-2'>
            <SavePillHost />
            <h1 className='text-2xl font-bold'>Exercises</h1>

            {admin ? (
                <>
                    <details className='rounded-xl border border-border p-3 bg-card'>
                        <summary className='cursor-pointer text-sm font-medium'>
                            Add an exercise to the catalog
                        </summary>
                        <div className='mt-3'>
                            <ExerciseForm />
                        </div>
                    </details>

                    {(requests ?? []).length > 0 && (
                        <div className='rounded-xl border border-border p-3 bg-card'>
                            <div className='text-sm font-medium'>
                                Requests ({requests!.length})
                            </div>
                            <ul className='mt-2 flex flex-col gap-2'>
                                {requests!.map(r => (
                                    <li
                                        key={r.id}
                                        className='rounded-lg border border-border'>
                                        <details>
                                            <summary className='flex cursor-pointer list-none items-center justify-between px-3 py-2 text-sm'>
                                                <span>
                                                    {r.name}
                                                    {r.note && (
                                                        <span className='ml-2 text-xs text-text-muted'>
                                                            — {r.note}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className='text-xs text-text-muted'>
                                                    ▾
                                                </span>
                                            </summary>
                                            <div className='flex flex-col gap-3 border-t border-border p-3'>
                                                <ExerciseForm
                                                    defaultName={r.name}
                                                    requestId={r.id}
                                                    submitLabel='Add to catalog'
                                                />
                                                <form
                                                    action={
                                                        dismissExerciseRequest
                                                    }>
                                                    <input
                                                        type='hidden'
                                                        name='request_id'
                                                        value={r.id}
                                                    />
                                                    <SubmitButton
                                                        pendingText='…'
                                                        className='text-xs text-text-muted hover:text-rose-400 disabled:opacity-50'>
                                                        Dismiss request
                                                    </SubmitButton>
                                                </form>
                                            </div>
                                        </details>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </>
            ) : (
                <details className='rounded-xl border border-border p-3 bg-card'>
                    <summary className='cursor-pointer text-sm font-medium'>
                        Request an exercise
                    </summary>
                    <form
                        action={requestExercise}
                        className='mt-3 flex flex-col gap-3'>
                        <input
                            name='name'
                            required
                            placeholder='Exercise name'
                            className={inp}
                        />
                        <textarea
                            name='note'
                            rows={2}
                            placeholder="Anything else — a link, how it's done, why you want it (optional)"
                            className={inp}
                        />
                        <SubmitButton
                            pendingText='Sending…'
                            className='self-start rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-fg disabled:opacity-50'>
                            Send request
                        </SubmitButton>
                        <p className='text-xs text-text-muted'>
                            Goes to the app admin. You&apos;ll see it in the
                            catalog once it&apos;s added.
                        </p>
                    </form>
                </details>
            )}

            {admin && (
                <a
                    href='/admin/splits'
                    className='rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-surface bg-card'>
                    Edit split presets →
                </a>
            )}

            {admin && archived.length > 0 && (
                <details className='rounded-xl border border-border p-3 bg-card'>
                    <summary className='cursor-pointer text-sm font-medium'>
                        Archived ({archived.length})
                    </summary>
                    <ul className='mt-2 flex flex-col gap-1'>
                        {archived.map(e => (
                            <li
                                key={e.id}
                                className='flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm'>
                                <span className='text-text-muted'>
                                    {e.name}
                                    <span className='ml-2 text-xs'>
                                        {CATEGORY_LABEL[e.category]}
                                    </span>
                                </span>
                                <div className='flex gap-2'>
                                    <form action={setExerciseArchived}>
                                        <input
                                            type='hidden'
                                            name='exercise_id'
                                            value={e.id}
                                        />
                                        <input
                                            type='hidden'
                                            name='archived'
                                            value='false'
                                        />
                                        <SubmitButton
                                            pendingText='…'
                                            className={neutralBtn}>
                                            Unarchive
                                        </SubmitButton>
                                    </form>
                                    <form action={deleteExercise}>
                                        <input
                                            type='hidden'
                                            name='exercise_id'
                                            value={e.id}
                                        />
                                        <SubmitButton
                                            pendingText='…'
                                            className={deleteBtn}>
                                            Delete
                                        </SubmitButton>
                                    </form>
                                </div>
                            </li>
                        ))}
                    </ul>
                </details>
            )}

            {/* one search over everything; Favorites is a chip of its own */}
            <ExerciseSearch
                groups={[
                    ...(favorites.length
                        ? [
                              {
                                  id: "favorites",
                                  label: "Favorites",
                                  count: favorites.length,
                              },
                          ]
                        : []),
                    ...categories.map(c => ({
                        id: c,
                        label: CATEGORY_LABEL[c],
                        count: grouped.get(c)!.length,
                        dot: CATEGORY_DOT[c],
                    })),
                ]}>
                {favorites.length > 0 && (
                    <section
                        data-exercise-group
                        data-group-id='favorites'
                        hidden>
                        <h2 className='mb-1 flex items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-secondary'>
                            <span className='text-rose-500'>♥</span>
                            Favorites
                        </h2>
                        <ul className='rows stagger flex flex-col gap-0.5 rounded-2xl border border-border bg-card p-1'>
                            <GroupedExerciseList
                                items={favorites}
                                renderItem={renderExercise}
                            />
                        </ul>
                    </section>
                )}
                {categories.map(c => (
                    <section
                        key={c}
                        data-exercise-group
                        data-group-id={c}>
                        <h2 className='mb-1 flex items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-secondary'>
                            <span
                                className={`inline-block h-2 w-2 rounded-full ${CATEGORY_DOT[c]}`}
                            />
                            {CATEGORY_LABEL[c]}
                            <span className='font-normal normal-case tracking-normal'>
                                {grouped.get(c)!.length}
                            </span>
                        </h2>
                        <ul className='rows flex flex-col gap-0.5 rounded-2xl border border-border bg-card p-1'>
                            <GroupedExerciseList
                                items={grouped.get(c)!}
                                renderItem={renderExercise}
                            />
                        </ul>
                    </section>
                ))}
            </ExerciseSearch>
        </div>
    );
}
