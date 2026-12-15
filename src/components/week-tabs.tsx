"use client";

import { Children, useState } from "react";

/** Weeks as a row of tabs over one panel at a time, instead of a dropdown per
 *  week. Panels are passed as children, in the same order as `weeks`. */
export function WeekTabs({
    weeks,
    initial,
    children,
}: {
    weeks: { label: string; sub?: string; now?: boolean }[];
    initial: number;
    children: React.ReactNode;
}) {
    const [i, setI] = useState(initial);
    const panels = Children.toArray(children);
    return (
        <div className='flex flex-col gap-3'>
            <div
                role='tablist'
                className='no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5'>
                {weeks.map((w, wi) => {
                    const on = wi === i;
                    return (
                        <button
                            key={wi}
                            type='button'
                            role='tab'
                            aria-selected={on}
                            onClick={() => setI(wi)}
                            className={`relative flex shrink-0 flex-col items-center rounded-xl border px-3 py-1.5 text-xs ${
                                on
                                    ? "border-primary bg-primary text-primary-fg"
                                    : "border-border text-text-muted hover:text-text"
                            }`}>
                            <span className='font-semibold'>{w.label}</span>
                            {w.sub && (
                                <span className='text-[10px] opacity-75'>
                                    {w.sub}
                                </span>
                            )}
                            {w.now && !on && (
                                <span className='absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary ring-2 ring-bg' />
                            )}
                        </button>
                    );
                })}
            </div>
            <div
                key={i}
                role='tabpanel'
                className='animate-fade'>
                {panels[i]}
            </div>
        </div>
    );
}
