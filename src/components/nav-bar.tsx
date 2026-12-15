"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    CalendarIcon,
    ChartIcon,
    DumbbellIcon,
    ProgramsIcon,
    ResumeIcon,
    UsersIcon,
} from "@/components/icons";
import { getActiveSession } from "@/lib/active-session";
import { CATEGORY_DOT } from "@/lib/labels";
import type { Enums } from "@/lib/supabase/database.types";

const NAV = [
    {
        href: "/exercises",
        label: "Exercises",
        Icon: DumbbellIcon,
        match: (p: string) => p.startsWith("/exercises"),
    },
    {
        href: "/parties",
        label: "Parties",
        Icon: UsersIcon,
        match: (p: string) => p.startsWith("/parties"),
    },
    {
        href: "/progress",
        label: "Progress",
        Icon: ChartIcon,
        match: (p: string) => p.startsWith("/progress"),
    },
    {
        href: "/programs",
        label: "Programs",
        Icon: ProgramsIcon,
        match: (p: string) => p.startsWith("/programs"),
    },
];

export function NavBar() {
    const pathname = usePathname();
    const [resume, setResume] = useState<{
        dayId: string;
        category: string | null;
    } | null>(null);

    useEffect(() => {
        const check = () => {
            const s = getActiveSession();
            const suppressed =
                !s ||
                pathname === "/" ||
                pathname.startsWith(`/day/${s.dayId}`);
            setResume(
                suppressed ? null : { dayId: s.dayId, category: s.category },
            );
        };
        check();
        window.addEventListener("storage", check);
        window.addEventListener("focus", check);
        return () => {
            window.removeEventListener("storage", check);
            window.removeEventListener("focus", check);
        };
    }, [pathname]);

    const dotClass = resume
        ? CATEGORY_DOT[
              (resume.category ?? "custom") as Enums<"muscle_category">
          ]
        : "bg-accent";

    const onCalendarTab = pathname === "/" || pathname.startsWith("/day");
    const calendarTab = resume
        ? {
              href: `/day/${resume.dayId}`,
              label: "Resume",
              Icon: ResumeIcon,
              active: false,
              badge: true,
          }
        : {
              href: "/",
              label: "Calendar",
              Icon: CalendarIcon,
              active: onCalendarTab,
              badge: false,
          };

    const tabs = [
        calendarTab,
        ...NAV.map(n => ({ ...n, active: n.match(pathname), badge: false })),
    ];

    return (
        <nav
            className='fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-2xl px-3'
            style={{
                paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
            }}>
            <div className='grid grid-cols-5 gap-1 rounded-2xl border border-border bg-card/85 p-1.5 shadow-lg shadow-black/5 backdrop-blur-xl dark:shadow-black/40'>
                {tabs.map(({ href, label, Icon, active, badge }) => (
                    <Link
                        key={label}
                        href={href}
                        // The nav bar sits in view the whole time, so Next's viewport
                        // prefetch would cache each tab's data as soon as a day loads —
                        // long before you actually switch tabs, making things like this
                        // day's "Set default" writes look like they never landed on the
                        // Exercises tab. Always fetch fresh on tap instead.
                        prefetch={false}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-center text-[11px] font-medium transition-colors ${
                            active
                                ? "bg-primary/15 text-text"
                                : "text-text-muted hover:text-text"
                        } ${badge ? "text-accent" : ""}`}>
                        <span
                            // re-mounts when the tab turns on, so it pops once
                            key={active ? "on" : "off"}
                            className={`relative ${active ? "animate-pop text-accent" : ""}`}>
                            <Icon className='h-5 w-5' />
                            {badge && (
                                <span
                                    className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ${dotClass}`}
                                />
                            )}
                        </span>
                        {label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
