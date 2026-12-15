"use client";

import { useState, useTransition } from "react";
import { slideProgramWeek } from "@/app/actions";
import { dayDiff } from "@/lib/date";

/** Move a program day (and the rest of its program week) later, for when a
 *  day has to be skipped: Thursday and Friday become Friday and Saturday, and
 *  the weeks after stay as they are. A missed day can go straight to today. */
export function SlideProgramDay({
    dayId,
    dayNumber,
    date,
    todayISO,
}: {
    dayId: string;
    dayNumber: number;
    date: string;
    todayISO: string;
}) {
    const [pending, start] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const behind = dayDiff(date, todayISO); // > 0: this day has gone by

    const slide = (days: number, what: string) => {
        if (
            !confirm(
                `Move Day ${dayNumber} ${what}, and the rest of this program week with it? The weeks after stay where they are.`,
            )
        )
            return;
        setError(null);
        start(async () => {
            const res = await slideProgramWeek(dayId, days);
            if (res.error) setError(res.error);
        });
    };

    // not missed: just a quiet line, the session card says the rest
    if (behind <= 0) {
        return (
            <div className='flex items-center justify-between gap-2 px-1 text-xs text-text-muted'>
                <span>Skipping this day?</span>
                <button
                    type='button'
                    disabled={pending}
                    onClick={() => slide(1, "a day later")}
                    className='rounded-full px-2.5 py-1 font-medium text-text hover:bg-surface disabled:opacity-50'>
                    {pending ? "Moving…" : "Push back a day →"}
                </button>
                {error && (
                    <span className='text-rose-600 dark:text-rose-300'>
                        {error}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className='flex animate-rise flex-col gap-2 rounded-2xl bg-primary/15 px-4 py-3 ring-1 ring-primary/40'>
            <p className='text-sm'>
                <span className='font-semibold'>
                    Day {dayNumber} was missed.
                </span>{" "}
                <span className='text-text-muted'>
                    Slide it and the rest of this week later; the weeks after
                    stay put.
                </span>
            </p>
            <div className='flex flex-wrap gap-2'>
                <button
                    type='button'
                    disabled={pending}
                    onClick={() => slide(behind, "to today")}
                    className='rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-fg disabled:opacity-50'>
                    Move to today
                </button>
                <button
                    type='button'
                    disabled={pending}
                    onClick={() => slide(1, "a day later")}
                    className='rounded-full border border-border bg-card px-4 py-1.5 text-sm hover:bg-surface disabled:opacity-50'>
                    {pending ? "Moving…" : "Push back a day"}
                </button>
            </div>
            {error && (
                <p className='text-xs text-rose-600 dark:text-rose-300'>
                    {error}
                </p>
            )}
        </div>
    );
}
