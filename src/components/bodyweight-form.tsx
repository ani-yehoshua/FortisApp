"use client";

import { useState } from "react";
import { logBodyweight } from "@/app/actions";
import type { Unit } from "@/lib/units";

const KG_PER_LB = 0.45359237;

/** Log a bodyweight in either lb or kg. It's always saved in your profile's
 *  unit, so typing kg into a lb profile converts before it's stored. */
export function BodyweightForm({
    units,
    todayISO,
}: {
    units: Unit;
    todayISO: string;
}) {
    const [entry, setEntry] = useState<Unit>(units);
    const [value, setValue] = useState("");
    const n = Number(value);
    const stored =
        value === "" || !Number.isFinite(n)
            ? ""
            : entry === units
              ? value
              : String(
                    Math.round(
                        (entry === "kg" ? n / KG_PER_LB : n * KG_PER_LB) * 10,
                    ) / 10,
                );

    return (
        <form
            action={async fd => {
                await logBodyweight(fd);
                setValue("");
            }}
            className='flex flex-wrap gap-2'>
            <input
                type='date'
                name='date'
                defaultValue={todayISO}
                aria-label='Date'
                className='min-w-0 flex-1 rounded-xl border border-transparent bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary focus:bg-card'
            />
            <div className='flex items-center rounded-xl border border-transparent bg-surface focus-within:border-primary focus-within:bg-card'>
                <input
                    type='number'
                    step='0.1'
                    inputMode='decimal'
                    required
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    placeholder='Weight'
                    aria-label={`Weight (${entry})`}
                    className='w-20 bg-transparent py-2.5 pl-3 text-sm outline-none'
                />
                {/* the unit you're typing in: a little lb | kg switch */}
                <div
                    role='radiogroup'
                    aria-label='Unit'
                    className='mr-1 flex rounded-lg bg-surface-2 p-0.5'>
                    {(["lb", "kg"] as const).map(x => (
                        <button
                            key={x}
                            type='button'
                            role='radio'
                            aria-checked={entry === x}
                            onClick={() => setEntry(x)}
                            className={`rounded-md px-2 py-1 text-xs font-semibold ${
                                entry === x
                                    ? "bg-card text-text shadow-sm"
                                    : "text-text-muted"
                            }`}>
                            {x}
                        </button>
                    ))}
                </div>
            </div>
            <input
                type='hidden'
                name='weight'
                value={stored}
            />
            <button className='rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg'>
                Log
            </button>
            {entry !== units && stored && (
                <p className='w-full text-xs text-text-muted'>
                    Saved as {stored} {units}
                </p>
            )}
        </form>
    );
}
