"use client";

import { useState } from "react";
import { GroupedExerciseList } from "@/components/grouped-exercise-list";
import {
    CATEGORY_DOT,
    CATEGORY_LABEL,
    CATEGORY_ORDER,
    muscleList,
} from "@/lib/labels";
import type { VariantItem } from "@/lib/variants";
import type { Enums } from "@/lib/supabase/database.types";

type Cat = Enums<"muscle_category">;
type Pickable = VariantItem & {
    name: string;
    category: Cat;
    primary_muscles: string[];
};

/** One flat, scrolling list for picking an exercise, in place of a dropdown per
 *  category: a row of chips picks what's shown ("For this day", "All", or one
 *  category) and the list underneath has a small heading per category.
 *  Exercises that don't fit the day are still pickable, just quieter.
 *  `items` arrive already narrowed by search and equipment. */
export function ExercisePickerList<T extends Pickable>({
    items,
    fits,
    fitsLabel,
    narrowing,
    onPick,
    maxHeight = "max-h-96",
}: {
    items: T[];
    /** whether an exercise belongs on this day */
    fits: (item: T) => boolean;
    /** the "For this day" chip's text, e.g. "Push" */
    fitsLabel: string;
    /** a search or filter is narrowing the list: open variations up */
    narrowing: boolean;
    onPick: (item: T) => void;
    maxHeight?: string;
}) {
    const fitCount = items.filter(fits).length;
    const [chosen, setChosen] = useState<"fits" | "all" | Cat>(
        fitCount > 0 ? "fits" : "all",
    );
    // a search that finds nothing for the day shows everything it did find
    const view =
        chosen === "fits" && fitCount === 0 && narrowing ? "all" : chosen;

    const present = CATEGORY_ORDER.filter(c =>
        items.some(i => i.category === c),
    ).sort((a, b) => CATEGORY_LABEL[a].localeCompare(CATEGORY_LABEL[b]));
    const shown = items.filter(i =>
        view === "fits" ? fits(i) : view === "all" ? true : i.category === view,
    );
    // what fits the day comes first, then the rest
    const sections = present
        .map(c => ({
            category: c,
            items: shown.filter(i => i.category === c),
        }))
        .filter(s => s.items.length > 0)
        .sort((a, b) => Number(fits(b.items[0])) - Number(fits(a.items[0])));

    const chip = (on: boolean) =>
        `shrink-0 rounded-full border px-3 py-1 text-xs ${
            on
                ? "border-primary bg-primary text-primary-fg font-medium"
                : "border-border text-text-muted hover:text-text"
        }`;

    return (
        <div className='flex flex-col gap-2'>
            <div className='no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5'>
                {fitCount > 0 && (
                    <button
                        type='button'
                        onClick={() => setChosen("fits")}
                        className={chip(view === "fits")}>
                        {fitsLabel} · {fitCount}
                    </button>
                )}
                <button
                    type='button'
                    onClick={() => setChosen("all")}
                    className={chip(view === "all")}>
                    All · {items.length}
                </button>
                {present.map(c => (
                    <button
                        key={c}
                        type='button'
                        onClick={() => setChosen(c)}
                        className={chip(view === c)}>
                        {CATEGORY_LABEL[c]}
                    </button>
                ))}
            </div>

            <div
                className={`${maxHeight} overflow-y-auto overscroll-contain rounded-xl border border-border bg-card`}>
                {sections.length === 0 ? (
                    <p className='px-3 py-6 text-center text-sm text-text-muted'>
                        No matching exercises.
                    </p>
                ) : (
                    sections.map(sec => {
                        const off = !fits(sec.items[0]);
                        return (
                            <section key={sec.category}>
                                {(sections.length > 1 || view === "all") && (
                                    <h3 className='sticky top-0 z-[1] flex items-center gap-2 bg-bg/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-secondary backdrop-blur'>
                                        <span
                                            className={`inline-block h-2 w-2 rounded-full ${CATEGORY_DOT[sec.category]}`}
                                        />
                                        {CATEGORY_LABEL[sec.category]}
                                        <span className='font-normal normal-case tracking-normal'>
                                            {sec.items.length}
                                        </span>
                                    </h3>
                                )}
                                <ul className='rows flex flex-col gap-0.5 px-1.5 pb-1.5'>
                                    <GroupedExerciseList
                                        items={sec.items}
                                        open={narrowing}
                                        renderItem={(c, label) => (
                                            <li key={c.id}>
                                                <button
                                                    type='button'
                                                    onClick={() => onPick(c)}
                                                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface ${
                                                        off
                                                            ? "text-text-muted"
                                                            : ""
                                                    }`}>
                                                    <span>
                                                        {label ?? c.name}
                                                    </span>
                                                    <span className='truncate text-xs text-text-muted'>
                                                        {muscleList(
                                                            c.primary_muscles,
                                                        )}
                                                    </span>
                                                </button>
                                            </li>
                                        )}
                                    />
                                </ul>
                            </section>
                        );
                    })
                )}
            </div>
        </div>
    );
}
