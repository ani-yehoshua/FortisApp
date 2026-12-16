"use client";

import { useCallback, useRef, useState } from "react";
import { Popover } from "@/components/popover";

/** A filter button that opens a checklist, like a shop's filter dropdown.
 *  With several ticked, a row matches any of them. The button says what's on. */
export function FilterMenu({
    options,
    selected,
    onChange,
    anyLabel,
    noun,
}: {
    options: { id: string; label: string }[];
    selected: string[];
    onChange: (next: string[]) => void;
    /** button text with nothing ticked, e.g. "Any equipment" */
    anyLabel: string;
    /** plural for several ticked, e.g. "types" → "3 types" */
    noun: string;
}) {
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => setOpen(false), []);
    const summary =
        selected.length === 0
            ? anyLabel
            : selected.length === 1
              ? (options.find(o => o.id === selected[0])?.label ?? `1 ${noun}`)
              : `${selected.length} ${noun}`;

    return (
        <>
            <button
                ref={anchor}
                type='button'
                aria-haspopup='listbox'
                aria-expanded={open}
                onClick={() => setOpen(o => !o)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
                    selected.length
                        ? "border-primary bg-primary/15 font-medium text-text"
                        : "border-primary/50 bg-primary/5 text-accent hover:bg-primary/15"
                }`}>
                <svg
                    viewBox='0 0 16 16'
                    className='h-3.5 w-3.5'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.75'
                    strokeLinecap='round'
                    aria-hidden>
                    <path d='M2 4h12M4.5 8h7M7 12h2' />
                </svg>
                {summary}
                <span
                    className={`chev text-[10px] ${open ? "rotate-180" : ""}`}>
                    ▾
                </span>
            </button>
            <Popover
                open={open}
                onClose={close}
                anchor={anchor}
                align='start'
                className='w-56'>
                <div
                    role='listbox'
                    aria-multiselectable
                    className='flex flex-col'>
                    {options.map(o => {
                        const on = selected.includes(o.id);
                        return (
                            <button
                                key={o.id}
                                type='button'
                                role='option'
                                aria-selected={on}
                                onClick={() =>
                                    onChange(
                                        on
                                            ? selected.filter(x => x !== o.id)
                                            : [...selected, o.id],
                                    )
                                }
                                className='flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-surface'>
                                <span
                                    className={`grid h-4.5 w-4.5 shrink-0 place-items-center rounded-md border ${
                                        on
                                            ? "border-primary bg-primary text-primary-fg"
                                            : "border-border"
                                    }`}>
                                    {on && (
                                        <svg
                                            viewBox='0 0 16 16'
                                            className='h-3 w-3'
                                            fill='none'
                                            stroke='currentColor'
                                            strokeWidth='3'
                                            strokeLinecap='round'
                                            strokeLinejoin='round'>
                                            <path d='M3.5 8.5l3 3 6-7' />
                                        </svg>
                                    )}
                                </span>
                                {o.label}
                            </button>
                        );
                    })}
                </div>
                {selected.length > 0 && (
                    <div className='mt-1 border-t border-border p-1'>
                        <button
                            type='button'
                            onClick={() => {
                                onChange([]);
                                setOpen(false);
                            }}
                            className='w-full rounded-xl px-3 py-2 text-left text-xs text-text-muted hover:bg-surface hover:text-text'>
                            Clear filter
                        </button>
                    </div>
                )}
            </Popover>
        </>
    );
}
