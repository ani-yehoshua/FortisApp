"use client";

import { useEffect, useState } from "react";
import { ACCENTS, ACCENT_KEY, type AccentId } from "@/lib/palette";

/** The second colour (section labels, muscle names) on top of the colour
 *  scheme. "Auto" keeps the scheme's own pairing. Kept on this device only. */
export function AccentPicker() {
    const [current, setCurrent] = useState<AccentId | "auto">("auto");
    useEffect(() => {
        // the saved choice is only readable on the client
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrent(
            (document.documentElement.dataset.accent as AccentId) || "auto",
        );
    }, []);

    function pick(id: AccentId | "auto") {
        setCurrent(id);
        const root = document.documentElement;
        try {
            if (id === "auto") {
                root.removeAttribute("data-accent");
                localStorage.removeItem(ACCENT_KEY);
            } else {
                root.setAttribute("data-accent", id);
                localStorage.setItem(ACCENT_KEY, id);
            }
        } catch {}
    }

    const tile = (on: boolean) =>
        `flex flex-col items-center gap-1 rounded-xl border p-1.5 text-[11px] ${
            on
                ? "border-primary ring-2 ring-primary/40 font-semibold text-text"
                : "border-border text-text-muted hover:border-text-muted"
        }`;

    return (
        <div
            role='radiogroup'
            aria-label='Accent'
            className='grid grid-cols-5 gap-2 sm:grid-cols-9'>
            <button
                type='button'
                role='radio'
                aria-checked={current === "auto"}
                onClick={() => pick("auto")}
                className={tile(current === "auto")}>
                {/* the scheme's own second colour beside its primary */}
                <span
                    className='block h-7 w-7 rounded-full'
                    style={{
                        background:
                            "linear-gradient(135deg, var(--primary) 50%, var(--scheme-secondary) 50%)",
                    }}
                />
                Auto
            </button>
            {ACCENTS.map(a => (
                <button
                    key={a.id}
                    type='button'
                    role='radio'
                    aria-checked={current === a.id}
                    onClick={() => pick(a.id)}
                    className={tile(current === a.id)}>
                    <span
                        className='block h-7 w-7 rounded-full'
                        style={{ background: a.swatch }}
                    />
                    {a.label}
                </button>
            ))}
        </div>
    );
}
