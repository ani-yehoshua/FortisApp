"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** A panel pinned to a trigger button, drawn on top of the page (portalled to
 *  <body>) and kept inside the screen: it lines up with the trigger's right or
 *  left edge, slides back in from either side, and flips above the trigger
 *  when there's no room below. Closes on an outside tap or Escape. */
export function Popover({
    open,
    onClose,
    anchor,
    align = "end",
    className = "",
    children,
}: {
    open: boolean;
    onClose: () => void;
    anchor: React.RefObject<HTMLElement | null>;
    align?: "start" | "end";
    className?: string;
    children: React.ReactNode;
}) {
    const panel = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

    useLayoutEffect(() => {
        if (!open) return;
        const place = () => {
            const a = anchor.current?.getBoundingClientRect();
            const p = panel.current;
            if (!a || !p) return;
            const m = 8;
            const w = p.offsetWidth;
            const h = p.offsetHeight;
            const vw = document.documentElement.clientWidth;
            const vh = window.innerHeight;
            let left = align === "end" ? a.right - w : a.left;
            left = Math.min(Math.max(m, left), vw - w - m);
            let top = a.bottom + 6;
            if (top + h > vh - m && a.top - h - 6 > m) top = a.top - h - 6;
            setPos({ top, left });
        };
        place();
        window.addEventListener("resize", place);
        window.addEventListener("scroll", place, true);
        return () => {
            window.removeEventListener("resize", place);
            window.removeEventListener("scroll", place, true);
        };
    }, [open, align, anchor]);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            const t = e.target as Node;
            if (panel.current?.contains(t) || anchor.current?.contains(t))
                return;
            onClose();
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("pointerdown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open, onClose, anchor]);

    if (!open || typeof document === "undefined") return null;
    return createPortal(
        <div
            ref={panel}
            style={{
                position: "fixed",
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                visibility: pos ? "visible" : "hidden",
            }}
            className={`z-50 max-h-[60vh] max-w-[calc(100vw-1rem)] animate-drop-in overflow-y-auto rounded-2xl border border-border bg-card p-1 shadow-xl shadow-black/15 ${className}`}>
            {children}
        </div>,
        document.body,
    );
}
