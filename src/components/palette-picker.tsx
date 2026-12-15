"use client";

import { useEffect, useState } from "react";
import { PALETTES, PALETTE_KEY, type PaletteId } from "@/lib/palette";

/** The app's colour scheme: a tile per scheme showing its page, card and
 *  accent. Kept on this device only. */
export function PalettePicker() {
    const [current, setCurrent] = useState<PaletteId>("volt");
    useEffect(() => {
        // the saved choice is only readable on the client
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrent(
            (document.documentElement.dataset.palette as PaletteId) || "volt",
        );
    }, []);

    function pick(id: PaletteId) {
        setCurrent(id);
        document.documentElement.setAttribute("data-palette", id);
        try {
            localStorage.setItem(PALETTE_KEY, id);
        } catch {}
    }

    return (
        <div
            role='radiogroup'
            aria-label='Color scheme'
            className='grid grid-cols-4 gap-2 sm:grid-cols-7'>
            {PALETTES.map(p => {
                const [page, card, primary] = p.preview;
                const on = current === p.id;
                return (
                    <button
                        key={p.id}
                        type='button'
                        role='radio'
                        aria-checked={on}
                        onClick={() => pick(p.id)}
                        className={`flex flex-col gap-1.5 rounded-2xl border p-1.5 text-left text-[11px] ${
                            on
                                ? "border-primary ring-2 ring-primary/40"
                                : "border-border hover:border-text-muted"
                        }`}>
                        {/* a tiny screen: page, a card, an accent bar */}
                        <span
                            className='relative block h-12 overflow-hidden rounded-xl'
                            style={{ background: page }}>
                            <span
                                className='absolute inset-x-1.5 bottom-1.5 top-3 rounded-md'
                                style={{ background: card }}
                            />
                            <span
                                className='absolute bottom-3 left-3 h-1.5 w-6 rounded-full'
                                style={{ background: primary }}
                            />
                            <span
                                className='absolute right-3 top-1 h-1.5 w-1.5 rounded-full'
                                style={{ background: primary }}
                            />
                        </span>
                        <span
                            className={`px-0.5 ${on ? "font-semibold text-text" : "text-text-muted"}`}>
                            {p.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
