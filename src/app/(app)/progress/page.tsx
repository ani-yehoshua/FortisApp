import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BodyweightForm } from "@/components/bodyweight-form";
import {
    dayDiff,
    formatLong,
    formatShort,
    isoDateInTz,
    startOfWeek,
} from "@/lib/date";
import { getUserToday, getUserTimezone } from "@/lib/user-today";
import { HistoryList, type HistoryDay } from "@/components/history-list";
import {
    StrengthWidgets,
    type StrengthRow,
} from "@/components/strength-widgets";
import { MeasurementsPanel } from "@/components/measurements-panel";
import { ProgressAccordion } from "@/components/progress-accordion";
import type { MeasurementRow } from "@/lib/measurements";
import { fetchOneRmHistory } from "@/lib/one-rm-history";
import { unitLabel, type Unit } from "@/lib/units";

export default async function ProgressPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const [todayISO, tz] = await Promise.all([
        getUserToday(),
        getUserTimezone(),
    ]);

    const [
        { data: bw },
        { data: sets },
        { data: pastDays },
        { data: profile },
        { data: measurementRows },
    ] = await Promise.all([
        supabase
            .from("bodyweight_logs")
            .select("date, weight")
            .eq("user_id", user.id)
            .order("date", { ascending: false })
            .limit(500),
        supabase
            .from("set_logs")
            .select(
                "weight, reps, logged_at, planned_day_exercises(exercises(id, name, category, time_based))",
            )
            .eq("user_id", user.id)
            .not("weight", "is", null)
            .not("reps", "is", null)
            .order("logged_at", { ascending: false })
            .limit(2000),
        // ---- history: past days where you logged something --------------------
        // Only days with one of your logged sets come back (the inner joins),
        // each with just those exercises and your sets, so every logged day
        // shows up however old it is, not just the newest few planned ones.
        supabase
            .from("planned_days")
            .select(
                "id, date, category, party_id, is_deload, program_id, program_day_number, parties(name), programs(name), planned_day_exercises!inner(id, sort, exercises(name, primary_muscles, time_based, measurement), set_logs!inner(set_no, weight, reps))",
            )
            .eq("planned_day_exercises.set_logs.user_id", user.id)
            .not("planned_day_exercises.set_logs.reps", "is", null)
            .lte("date", todayISO)
            .order("date", { ascending: false })
            .limit(1000),
        supabase
            .from("profiles")
            .select("units")
            .eq("id", user.id)
            .maybeSingle(),
        supabase
            .from("body_measurements")
            .select("date, waist, neck, upper_arm, forearm, chest, thigh, calf")
            .eq("user_id", user.id)
            .order("date", { ascending: false })
            .limit(365),
    ]);

    const oneRms = await fetchOneRmHistory(supabase, user.id);
    const units: Unit = (profile?.units as Unit) ?? "lb";
    const u = unitLabel(units);

    // weighted sets for the Lifts widgets — dates resolved in the user's zone
    const strengthRows: StrengthRow[] = (sets ?? []).flatMap(s => {
        const ex = s.planned_day_exercises?.exercises;
        if (!ex || ex.time_based || s.weight == null || s.reps == null)
            return [];
        return [
            {
                exerciseId: ex.id,
                name: ex.name,
                category: ex.category,
                weight: s.weight,
                reps: s.reps,
                date: isoDateInTz(new Date(s.logged_at), tz),
            },
        ];
    });

    const bwMax = Math.max(1, ...(bw ?? []).map(b => b.weight));
    const bwMin = Math.min(bwMax, ...(bw ?? []).map(b => b.weight));

    // Year > month > week grouping, same collapse shape as HistoryList, so
    // long bodyweight history doesn't just dump a giant flat list.
    // bodyweight: newest first from the query; the chart reads oldest → newest
    const bwList = bw ?? [];
    const bwChart = [...bwList.slice(0, 60)].reverse();
    const bwLatest = bwList[0];
    // change over about a month: against the newest entry at least 28 days older
    const bwMonthAgo = bwLatest
        ? bwList.find(b => dayDiff(b.date, bwLatest.date) >= 28)
        : undefined;
    const bwDelta =
        bwLatest && bwMonthAgo
            ? Math.round((bwLatest.weight - bwMonthAgo.weight) * 10) / 10
            : null;
    const chartPath = (() => {
        if (bwChart.length < 2) return null;
        const W = 300;
        const H = 80;
        const lo = Math.min(...bwChart.map(b => b.weight));
        const hi = Math.max(...bwChart.map(b => b.weight));
        const span = hi - lo || 1;
        const pts = bwChart.map((b, i) => [
            (i / (bwChart.length - 1)) * W,
            H - 8 - ((b.weight - lo) / span) * (H - 16),
        ]);
        const line = pts
            .map(
                ([x, y], i) =>
                    `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`,
            )
            .join(" ");
        return {
            line,
            area: `${line} L${W},${H} L0,${H} Z`,
            last: pts[pts.length - 1],
            lo,
            hi,
        };
    })();
    // the list, with a heading wherever the month changes
    const MONTH_NAMES = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    const history: HistoryDay[] = (pastDays ?? [])
        .map(d => {
            // rep-based and timed volume are kept apart: timed sets store seconds
            // in `reps`, so weight × seconds would swamp weight × reps in one total
            let volume = 0;
            let timedVolume = 0;
            let topWeight = 0;
            let topName = "";
            const exercises: HistoryDay["exercises"] = [];

            for (const pde of [...d.planned_day_exercises].sort(
                (a, b) => a.sort - b.sort,
            )) {
                // a set needs reps; weight is optional (bodyweight exercises)
                const done = [...pde.set_logs]
                    .sort((a, b) => a.set_no - b.set_no)
                    .filter(l => l.reps != null);
                if (done.length === 0) continue;
                let exVol = 0;
                let exTop = 0;
                for (const l of done) {
                    const w = l.weight ?? 0;
                    exVol += w * l.reps!;
                    if (w > exTop) exTop = w;
                }
                // rows here always have reps, so a time / time-or-distance exercise
                // can only be a timed set
                const timed =
                    !!pde.exercises?.time_based ||
                    pde.exercises?.measurement === "time" ||
                    pde.exercises?.measurement === "time_or_distance";
                if (timed) timedVolume += exVol;
                else volume += exVol;
                if (exTop > topWeight) {
                    topWeight = exTop;
                    topName = pde.exercises?.name ?? "";
                }
                exercises.push({
                    pdeId: pde.id,
                    name: pde.exercises?.name ?? "?",
                    muscles: pde.exercises?.primary_muscles ?? [],
                    sets: done.map(l => ({
                        weight: l.weight ?? 0,
                        reps: l.reps!,
                    })),
                    volume: exVol,
                    timed,
                    top: exTop,
                });
            }

            return {
                id: d.id,
                date: d.date,
                category: d.category,
                partyName: d.party_id ? (d.parties?.name ?? "Party") : null,
                isDeload: d.is_deload,
                program:
                    d.program_id && d.programs
                        ? {
                              name: d.programs.name,
                              dayNumber: d.program_day_number,
                          }
                        : null,
                volume,
                timedVolume,
                exercisesDone: exercises.length,
                top: topWeight ? `${topName} ${topWeight}` : null,
                exercises,
            };
        })
        .filter(d => d.exercisesDone > 0);

    // group history into Sun–Sat weeks: weeks newest-first, days within a week
    // in chronological (ascending) order
    const weeks: { start: string; days: HistoryDay[] }[] = [];
    for (const d of history) {
        const ws = startOfWeek(d.date);
        const bucket = weeks.find(w => w.start === ws);
        if (bucket) bucket.days.push(d);
        else weeks.push({ start: ws, days: [d] });
    }
    for (const w of weeks) w.days.sort((a, b) => a.date.localeCompare(b.date));

    const bodyweight = (
        <div className='flex flex-col gap-4'>
            <BodyweightForm
                units={units}
                todayISO={todayISO}
            />

            {bwLatest && (
                <>
                    {/* the numbers that matter, then the trend */}
                    <div className='grid grid-cols-3 gap-2'>
                        <div className='rounded-xl bg-surface px-3 py-2.5'>
                            <div className='text-[10px] font-semibold uppercase tracking-wide text-text-muted'>
                                Latest
                            </div>
                            <div className='text-lg font-bold tabular-nums'>
                                {bwLatest.weight}
                                <span className='ml-0.5 text-xs font-normal text-text-muted'>
                                    {u}
                                </span>
                            </div>
                            <div className='text-[11px] text-text-muted'>
                                {formatShort(bwLatest.date)}
                            </div>
                        </div>
                        <div className='rounded-xl bg-surface px-3 py-2.5'>
                            <div className='text-[10px] font-semibold uppercase tracking-wide text-text-muted'>
                                30 days
                            </div>
                            <div
                                className={`text-lg font-bold tabular-nums ${
                                    bwDelta == null || bwDelta === 0
                                        ? ""
                                        : bwDelta > 0
                                          ? "text-sky-600 dark:text-sky-400"
                                          : "text-amber-600 dark:text-amber-400"
                                }`}>
                                {bwDelta == null
                                    ? "—"
                                    : `${bwDelta > 0 ? "+" : ""}${bwDelta}`}
                            </div>
                            <div className='text-[11px] text-text-muted'>
                                change
                            </div>
                        </div>
                        <div className='rounded-xl bg-surface px-3 py-2.5'>
                            <div className='text-[10px] font-semibold uppercase tracking-wide text-text-muted'>
                                Range
                            </div>
                            <div className='text-lg font-bold tabular-nums'>
                                {bwMin}–{bwMax}
                            </div>
                            <div className='text-[11px] text-text-muted'>
                                {bwList.length}{" "}
                                {bwList.length === 1 ? "entry" : "entries"}
                            </div>
                        </div>
                    </div>

                    {chartPath && (
                        <svg
                            viewBox='0 0 300 80'
                            preserveAspectRatio='none'
                            className='h-24 w-full overflow-visible'
                            aria-label={`Bodyweight trend over the last ${bwChart.length} entries`}>
                            <defs>
                                <linearGradient
                                    id='bw-fill'
                                    x1='0'
                                    y1='0'
                                    x2='0'
                                    y2='1'>
                                    <stop
                                        offset='0%'
                                        stopColor='var(--primary)'
                                        stopOpacity='0.35'
                                    />
                                    <stop
                                        offset='100%'
                                        stopColor='var(--primary)'
                                        stopOpacity='0'
                                    />
                                </linearGradient>
                            </defs>
                            <path
                                d={chartPath.area}
                                fill='url(#bw-fill)'
                            />
                            <path
                                d={chartPath.line}
                                fill='none'
                                stroke='var(--primary)'
                                strokeWidth='2.5'
                                strokeLinejoin='round'
                                strokeLinecap='round'
                                vectorEffect='non-scaling-stroke'
                            />
                            <circle
                                cx={chartPath.last[0]}
                                cy={chartPath.last[1]}
                                r='4'
                                fill='var(--primary)'
                                stroke='var(--card)'
                                strokeWidth='2'
                                vectorEffect='non-scaling-stroke'
                            />
                        </svg>
                    )}

                    <ul className='max-h-80 overflow-y-auto rounded-xl border border-border'>
                        {bwList.map((b, i) => {
                            const prev = bwList[i + 1];
                            const delta = prev
                                ? Math.round((b.weight - prev.weight) * 10) / 10
                                : 0;
                            const month = b.date.slice(0, 7);
                            const newMonth =
                                i === 0 ||
                                bwList[i - 1].date.slice(0, 7) !== month;
                            return (
                                <li key={b.date}>
                                    {newMonth && (
                                        <div className='sticky top-0 bg-card/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-muted backdrop-blur'>
                                            {
                                                MONTH_NAMES[
                                                    Number(month.slice(5)) - 1
                                                ]
                                            }{" "}
                                            {month.slice(0, 4)}
                                        </div>
                                    )}
                                    <div className='flex items-center gap-3 border-t border-border px-3 py-2 text-sm'>
                                        <span className='flex-1'>
                                            {formatLong(b.date)}
                                        </span>
                                        {delta !== 0 && (
                                            <span
                                                className={`text-xs tabular-nums ${
                                                    delta > 0
                                                        ? "text-sky-600 dark:text-sky-400"
                                                        : "text-amber-600 dark:text-amber-400"
                                                }`}>
                                                {delta > 0 ? "▲" : "▼"}{" "}
                                                {Math.abs(delta)}
                                            </span>
                                        )}
                                        <span className='w-16 text-right font-semibold tabular-nums'>
                                            {b.weight}
                                        </span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </div>
    );

    const measurements = (
        <MeasurementsPanel
            rows={(measurementRows ?? []) as MeasurementRow[]}
            units={units}
            todayISO={todayISO}
        />
    );

    const historySection = (
        <div>
            <p className='mb-2 text-xs text-text-muted'>
                Tick 2–4 days to compare them.
            </p>
            {weeks.length === 0 ? (
                <p className='text-sm text-text-muted'>
                    Completed days show up here once you&apos;ve logged sets on
                    them.
                </p>
            ) : (
                <HistoryList weeks={weeks} />
            )}
        </div>
    );

    const lifts = (
        <StrengthWidgets
            rows={strengthRows}
            oneRms={oneRms}
            todayISO={todayISO}
            units={units}
        />
    );

    return (
        <div className='flex flex-col gap-4'>
            <h1 className='text-lg font-semibold'>Progress</h1>
            <ProgressAccordion
                defaultOpen='bodyweight'
                sections={[
                    {
                        id: "bodyweight",
                        title: `Bodyweight (${u})`,
                        summary: bw?.length
                            ? `${bw[0].weight} ${u}`
                            : undefined,
                        content: bodyweight,
                    },
                    {
                        id: "measurements",
                        title: "Measurements",
                        content: measurements,
                    },
                    {
                        id: "history",
                        title: "History",
                        summary: weeks.length
                            ? `${history.length} ${history.length === 1 ? "day" : "days"}`
                            : undefined,
                        content: historySection,
                    },
                    { id: "lifts", title: "Lifts", content: lifts },
                ]}
            />
        </div>
    );
}
