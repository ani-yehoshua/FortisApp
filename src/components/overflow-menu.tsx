"use client";

import { useCallback, useRef, useState } from "react";
import { Popover } from "@/components/popover";

export type MenuItem = {
    label: string;
    onSelect: () => void;
    icon?: React.ReactNode;
    danger?: boolean;
    disabled?: boolean;
    hidden?: boolean;
};

/** A "⋯" button that opens a small list of actions, kept on screen. */
export function OverflowMenu({
    items,
    label = "More actions",
    className = "",
}: {
    items: MenuItem[];
    label?: string;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => setOpen(false), []);

    const shown = items.filter(i => !i.hidden);
    if (shown.length === 0) return null;

    return (
        <>
            <button
                ref={anchor}
                type='button'
                aria-label={label}
                aria-haspopup='menu'
                aria-expanded={open}
                onClick={() => setOpen(o => !o)}
                className={`grid h-8 w-8 place-items-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text ${
                    open ? "bg-surface-2 text-text" : ""
                } ${className}`}>
                <svg
                    viewBox='0 0 16 16'
                    className='h-4 w-4'
                    fill='currentColor'
                    aria-hidden>
                    <circle
                        cx='3'
                        cy='8'
                        r='1.5'
                    />
                    <circle
                        cx='8'
                        cy='8'
                        r='1.5'
                    />
                    <circle
                        cx='13'
                        cy='8'
                        r='1.5'
                    />
                </svg>
            </button>
            <Popover
                open={open}
                onClose={close}
                anchor={anchor}
                className='w-max'>
                <div role='menu'>
                    {shown.map(item => (
                        <button
                            key={item.label}
                            type='button'
                            role='menuitem'
                            disabled={item.disabled}
                            onClick={() => {
                                setOpen(false);
                                item.onSelect();
                            }}
                            className={`flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 pr-5 text-left text-sm disabled:opacity-40 ${
                                item.danger
                                    ? "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                                    : "hover:bg-surface"
                            }`}>
                            {item.icon && (
                                <span className='grid w-4 place-items-center text-text-muted'>
                                    {item.icon}
                                </span>
                            )}
                            {item.label}
                        </button>
                    ))}
                </div>
            </Popover>
        </>
    );
}
