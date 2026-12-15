"use client";

import { useEffect, useState } from "react";

const COLORS = [
    "var(--primary)",
    "#f43f5e",
    "#38bdf8",
    "#facc15",
    "#a78bfa",
    "var(--text)",
];

/** A one-off burst of confetti from the top middle of the screen, each time
 *  `fire` goes from false to true. Pure CSS, gone after ~1.4s. */
export function Confetti({ fire }: { fire: boolean }) {
    const [burst, setBurst] = useState(0);
    const [was, setWas] = useState(fire);
    if (fire !== was) {
        setWas(fire);
        if (fire) setBurst(b => b + 1);
    }
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        if (!burst) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setVisible(true);
        const t = setTimeout(() => setVisible(false), 1500);
        return () => clearTimeout(t);
    }, [burst]);

    if (!visible) return null;
    return (
        <div
            key={burst}
            aria-hidden
            className='pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center'>
            {Array.from({ length: 36 }, (_, i) => {
                const angle = (i / 36) * Math.PI * 2;
                const dist = 90 + ((i * 37) % 80);
                return (
                    <span
                        key={i}
                        className='absolute h-2.5 w-1.5 rounded-[2px]'
                        style={
                            {
                                background: COLORS[i % COLORS.length],
                                "--dx": `${Math.cos(angle) * dist}px`,
                                "--dy": `${Math.sin(angle) * dist + 140}px`,
                                "--rot": `${(i * 97) % 720}deg`,
                                animation: `confetti 1.3s cubic-bezier(0.15, 0.7, 0.3, 1) ${(i % 6) * 15}ms both`,
                            } as React.CSSProperties
                        }
                    />
                );
            })}
        </div>
    );
}
