import Link from "next/link";
import { CalendarArt } from "@/components/illustrations";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
    addDays,
    dayOfMonth,
    dowShort,
    formatRange,
    startOfWeek,
    weekDates,
} from "@/lib/date";
import { getUserToday } from "@/lib/user-today";
import {
    CATEGORY_BORDER,
    CATEGORY_LABEL,
    CATEGORY_STYLE,
    PROGRAM_STYLE,
    dayType,
} from "@/lib/labels";
import { ChevronLeftIcon } from "@/components/icons";
import { AddSessionForm } from "@/components/add-session-form";
import { ProgramEndPrompt } from "@/components/program-end-prompt";

export default async function CalendarPage({
    searchParams,
}: {
    searchParams: Promise<{ week?: string }>;
}) {
    const { week } = await searchParams;
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const todayISO = await getUserToday();
    const weekStart = startOfWeek(week ?? todayISO);
    const dates = weekDates(weekStart);

    const [{ data: days }, { data: programs }] = await Promise.all([
        supabase
            .from("planned_days")
            .select(
                "id, date, category, label, owner_user, party_id, program_day_number, parties(name), programs(name), planned_day_exercises(id)",
            )
            .gte("date", dates[0])
            .lte("date", dates[6])
            .order("date"),
        // saved days a session can be planned from
        supabase.from("programs").select("id, name").order("name"),
    ]);

    const byDate = new Map<string, NonNullable<typeof days>>();
    for (const d of days ?? []) {
        const arr = byDate.get(d.date) ?? [];
        arr.push(d);
        byDate.set(d.date, arr);
    }

    const prevWeek = addDays(weekStart, -7);
    const nextWeek = addDays(weekStart, 7);
    const sessionCount = dates.reduce(
        (n, d) => n + (byDate.get(d)?.length ?? 0),
        0,
    );

    return (
        <div className='flex flex-col gap-4'>
            <ProgramEndPrompt
                userId={user.id}
                todayISO={todayISO}
            />
            <div className='flex items-end justify-between gap-3'>
                <div>
                    <p className='text-xs font-medium uppercase tracking-wide text-text-muted'>
                        {dates.includes(todayISO) ? "This week" : "Week of"}
                    </p>
                    <h1 className='text-2xl font-bold'>
                        {formatRange(dates[0], dates[6])}
                    </h1>
                    {sessionCount > 0 && (
                        <p className='mt-0.5 text-xs text-text-muted'>
                            {sessionCount}{" "}
                            {sessionCount === 1 ? "session" : "sessions"}{" "}
                            planned
                        </p>
                    )}
                </div>
                <div className='flex items-center gap-1 text-sm'>
                    <Link
                        href={`/?week=${prevWeek}`}
                        className='grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-surface'
                        aria-label='Previous week'>
                        <ChevronLeftIcon />
                    </Link>
                    {!dates.includes(todayISO) && (
                        <Link
                            href='/'
                            className='rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface'>
                            Today
                        </Link>
                    )}
                    <Link
                        href={`/?week=${nextWeek}`}
                        className='grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-surface'
                        aria-label='Next week'>
                        <ChevronLeftIcon className='h-4 w-4 rotate-180' />
                    </Link>
                </div>
            </div>

            {sessionCount === 0 && (
                <div className='flex animate-rise items-center gap-4 rounded-2xl bg-surface/70 px-4 py-3'>
                    <CalendarArt className='h-14 w-16 shrink-0 text-text' />
                    <p className='text-sm text-text-muted'>
                        <span className='block font-semibold text-text'>
                            Nothing planned yet
                        </span>
                        Pick a day below to plan a session, or start a program.
                    </p>
                </div>
            )}

            <ul className='stagger flex flex-col gap-2'>
                {dates.map(date => {
                    const dayList = byDate.get(date) ?? [];
                    const isToday = date === todayISO;
                    return (
                        <li
                            key={date}
                            className={`rounded-2xl border bg-card p-3 shadow-sm shadow-black/[0.03] ${
                                isToday
                                    ? "border-primary/60 ring-1 ring-primary/30"
                                    : "border-border"
                            }`}>
                            <div className='flex gap-3'>
                                <div className='w-11 shrink-0 text-center'>
                                    <div
                                        className={`text-[10px] font-semibold uppercase tracking-wide ${isToday ? "text-accent" : "text-text-muted"}`}>
                                        {dowShort(date)}
                                    </div>
                                    <div
                                        className={`mx-auto mt-0.5 grid h-9 w-9 place-items-center rounded-full text-lg font-bold leading-none ${
                                            isToday
                                                ? "bg-primary text-primary-fg"
                                                : ""
                                        }`}>
                                        {dayOfMonth(date)}
                                    </div>
                                </div>

                                <div className='flex flex-1 flex-col gap-1.5'>
                                    {dayList.map(d => {
                                        // a day planned from a program has no
                                        // session type: it gets its own "Program"
                                        // pill, then where it falls in the program
                                        const isProgramDay =
                                            !!d.programs &&
                                            !!d.program_day_number;
                                        return (
                                            <Link
                                                key={d.id}
                                                href={`/day/${d.id}`}
                                                className={`flex items-center justify-between gap-2 rounded-xl border-l-4 bg-surface px-3 py-2.5 hover:bg-surface-2 ${
                                                    isProgramDay
                                                        ? "border-primary"
                                                        : CATEGORY_BORDER[
                                                              dayType(
                                                                  d.category,
                                                              )
                                                          ]
                                                }`}>
                                                <span className='flex items-center gap-2'>
                                                    <span
                                                        className={`rounded-md border px-2 py-0.5 text-xs ${
                                                            isProgramDay
                                                                ? PROGRAM_STYLE
                                                                : CATEGORY_STYLE[
                                                                      dayType(
                                                                          d.category,
                                                                      )
                                                                  ]
                                                        }`}>
                                                        {isProgramDay
                                                            ? "Program"
                                                            : d.category ||
                                                                !d.label
                                                              ? CATEGORY_LABEL[
                                                                    dayType(
                                                                        d.category,
                                                                    )
                                                                ]
                                                              : d.label}
                                                    </span>
                                                    {isProgramDay && (
                                                        <span className='text-xs text-text-muted'>
                                                            · Day{" "}
                                                            {
                                                                d.program_day_number
                                                            }
                                                            {d.label &&
                                                                ` - ${d.label}`}
                                                        </span>
                                                    )}
                                                    {d.party_id && (
                                                        <span className='text-xs text-text-muted'>
                                                            ·{" "}
                                                            {d.parties?.name ??
                                                                "Party"}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className='text-xs text-text-muted'>
                                                    {
                                                        d.planned_day_exercises
                                                            .length
                                                    }{" "}
                                                    exercises
                                                </span>
                                            </Link>
                                        );
                                    })}

                                    <AddSessionForm
                                        date={date}
                                        programs={programs ?? []}
                                    />
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
