"use client";

import { FilterMenu } from "@/components/filter-menu";
import { EQUIPMENT } from "@/lib/equipment";

/** "Any equipment" filter dropdown for exercise lists. With several ticked,
 *  an exercise matches any of them. */
export function EquipmentFilter({
    selected,
    onChange,
}: {
    selected: string[];
    onChange: (next: string[]) => void;
}) {
    return (
        <FilterMenu
            options={EQUIPMENT.map(e => ({ id: e.id, label: e.label }))}
            selected={selected}
            onChange={onChange}
            anyLabel='Any equipment'
            noun='types'
        />
    );
}
