"use client";

import { useRef, useState } from "react";
import { EquipmentFilter } from "@/components/equipment-filter";
import { SearchInput } from "@/components/search-input";
import { matchesEquipment } from "@/lib/equipment";

export type SearchGroup = {
    id: string;
    label: string;
    count: number;
    /** a CATEGORY_DOT class, or none */
    dot?: string;
};

/** Search, an equipment filter and a row of chips over server-rendered
 *  exercise sections, narrowing them by toggling [hidden] — no exercise data
 *  needs to come to the client. Each section carries data-exercise-group and
 *  data-group-id; each exercise row data-exercise-name and data-equipment.
 *  A "favorites" section only shows under its own chip, so "All" doesn't list
 *  hearted exercises twice. */
export function ExerciseSearch({
    groups,
    children,
}: {
    groups: SearchGroup[];
    children: React.ReactNode;
}) {
    const [query, setQuery] = useState("");
    const [equipment, setEquipment] = useState<string[]>([]);
    const [chosen, setChosen] = useState("all");
    const [empty, setEmpty] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    function apply(q: string, equip: string[], view: string) {
        const root = rootRef.current;
        if (!root) return;
        const needle = q.trim().toLowerCase();
        // open variations up while a search or filter is narrowing the list
        const narrowing = needle.length > 0 || equip.length > 0;
        let anyShown = false;

        root.querySelectorAll<HTMLElement>("[data-exercise-group]").forEach(
            group => {
                const id = group.dataset.groupId ?? "";
                const inView =
                    view === "all" ? id !== "favorites" : id === view;
                let anyVisible = false;
                group
                    .querySelectorAll<HTMLElement>("[data-exercise-name]")
                    .forEach(item => {
                        const match =
                            (!needle ||
                                (item.dataset.exerciseName ?? "")
                                    .toLowerCase()
                                    .includes(needle)) &&
                            matchesEquipment(item.dataset.equipment, equip);
                        item.hidden = !match;
                        if (match) anyVisible = true;
                    });
                // a variations entry (e.g. "Lat Pulldown") follows its members
                group
                    .querySelectorAll<HTMLElement>("[data-variant-group]")
                    .forEach(variants => {
                        const anyMatch = Array.from(
                            variants.querySelectorAll<HTMLElement>(
                                "[data-exercise-name]",
                            ),
                        ).some(item => !item.hidden);
                        variants.hidden = !anyMatch;
                        variants
                            .querySelectorAll<HTMLElement>(
                                "[data-grip-section]",
                            )
                            .forEach(sec => {
                                sec.hidden = !Array.from(
                                    sec.querySelectorAll<HTMLElement>(
                                        "[data-exercise-name]",
                                    ),
                                ).some(item => !item.hidden);
                            });
                        const details = variants.querySelector("details");
                        if (details) details.open = narrowing;
                    });
                group.hidden = !inView || !anyVisible;
                if (!group.hidden) anyShown = true;
            },
        );
        setEmpty(!anyShown);
    }

    const chip = (on: boolean) =>
        `flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
            on
                ? "border-primary bg-primary font-medium text-primary-fg"
                : "border-primary/50 bg-primary/5 text-accent hover:bg-primary/15"
        }`;

    return (
        <div className='flex flex-col gap-3'>
            <SearchInput
                value={query}
                onChange={v => {
                    setQuery(v);
                    apply(v, equipment, chosen);
                }}
                placeholder='Search exercises'
            />
            <div className='flex items-center gap-2'>
                <EquipmentFilter
                    selected={equipment}
                    onChange={next => {
                        setEquipment(next);
                        apply(query, next, chosen);
                    }}
                />
                <span className='h-5 w-px shrink-0 bg-border' />
                <div className='no-scrollbar -mr-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 pr-4'>
                    <button
                        type='button'
                        onClick={() => {
                            setChosen("all");
                            apply(query, equipment, "all");
                        }}
                        className={chip(chosen === "all")}>
                        All
                    </button>
                    {groups.map(g => (
                        <button
                            key={g.id}
                            type='button'
                            onClick={() => {
                                setChosen(g.id);
                                apply(query, equipment, g.id);
                            }}
                            className={chip(chosen === g.id)}>
                            {g.id === "favorites" ? (
                                <span
                                    aria-hidden
                                    className={
                                        chosen === g.id ? "" : "text-rose-500"
                                    }>
                                    ♥
                                </span>
                            ) : (
                                g.dot && (
                                    <span
                                        className={`inline-block h-2 w-2 rounded-full ${g.dot}`}
                                    />
                                )
                            )}
                            {g.label}
                            <span className='opacity-60'>{g.count}</span>
                        </button>
                    ))}
                </div>
            </div>
            <div
                ref={rootRef}
                className='flex flex-col gap-5'>
                {children}
            </div>
            {empty && (
                <p className='py-6 text-center text-sm text-text-muted'>
                    No matching exercises.
                </p>
            )}
        </div>
    );
}
