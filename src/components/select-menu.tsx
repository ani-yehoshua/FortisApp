"use client";

import { useCallback, useRef, useState } from "react";
import { Popover } from "@/components/popover";

/** A pill button that opens a list to pick one option from, kept on screen.
 *  Used instead of a native <select> so the pill shows exactly one label. */
export function SelectMenu<T extends string>({
    value,
    options,
    onChange,
    label,
    buttonClassName = "",
    renderLabel,
}: {
    value: T;
    options: { value: T; label: string; dot?: string }[];
    onChange: (v: T) => void;
    /** accessible name, e.g. "Day type" */
    label: string;
    buttonClassName?: string;
    /** what the closed pill shows; defaults to the option's label */
    renderLabel?: (o: {
        value: T;
        label: string;
        dot?: string;
    }) => React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => setOpen(false), []);
    const current = options.find(o => o.value === value) ?? options[0];

    return (
        <>
            <button
                ref={anchor}
                type='button'
                aria-label={`${label}: ${current?.label}`}
                aria-haspopup='listbox'
                aria-expanded={open}
                onClick={() => setOpen(o => !o)}
                className={`flex items-center gap-1.5 ${buttonClassName}`}>
                {current &&
                    (renderLabel ? renderLabel(current) : current.label)}
                <span
                    className={`chev text-[10px] opacity-70 ${open ? "rotate-180" : ""}`}>
                    ▾
                </span>
            </button>
            <Popover
                open={open}
                onClose={close}
                anchor={anchor}
                align='start'
                className='w-max min-w-[10rem]'>
                <div
                    role='listbox'
                    aria-label={label}>
                    {options.map(o => {
                        const on = o.value === value;
                        return (
                            <button
                                key={o.value}
                                type='button'
                                role='option'
                                aria-selected={on}
                                onClick={() => {
                                    setOpen(false);
                                    if (!on) onChange(o.value);
                                }}
                                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm hover:bg-surface ${
                                    on ? "font-semibold" : ""
                                }`}>
                                {o.dot && (
                                    <span
                                        className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${o.dot}`}
                                    />
                                )}
                                <span className='flex-1'>{o.label}</span>
                                {on && (
                                    <svg
                                        viewBox='0 0 16 16'
                                        className='h-4 w-4 text-accent'
                                        fill='none'
                                        stroke='currentColor'
                                        strokeWidth='2.5'
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        aria-hidden>
                                        <path d='M3.5 8.5l3 3 6-7' />
                                    </svg>
                                )}
                            </button>
                        );
                    })}
                </div>
            </Popover>
        </>
    );
}
