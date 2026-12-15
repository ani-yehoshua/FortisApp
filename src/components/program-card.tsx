import Link from "next/link";
import {
    DIFFICULTY_LABEL,
    DIFFICULTY_STYLE,
    durationLabel,
    parseDifficulty,
} from "@/lib/programs";

export type ProgramSummary = {
    id: string;
    name: string;
    description: string | null;
    difficulty: string | null;
    duration_unit: string;
    duration_count: number;
    program_days: {
        id: string;
        position: number;
        name: string;
        is_rest: boolean;
    }[];
};

/** A program as a card: its name, how long it runs, and the days it's made of. */
export function ProgramCard({ program }: { program: ProgramSummary }) {
    const days = [...program.program_days].sort(
        (a, b) => a.position - b.position,
    );
    const training = days.filter(d => !d.is_rest);
    const rest = days.length - training.length;
    const difficulty = parseDifficulty(program.difficulty);

    return (
        <Link
            href={`/programs/${program.id}`}
            className='group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 hover:border-primary/60 hover:shadow-lg hover:shadow-black/5'>
            <div className='flex items-start justify-between gap-3'>
                <div className='min-w-0'>
                    <h3 className='font-semibold leading-snug'>
                        {program.name}
                    </h3>
                    <p className='mt-0.5 text-xs text-text-muted'>
                        {durationLabel(
                            program.duration_unit,
                            program.duration_count,
                        )}
                        {training.length > 0 && (
                            <>
                                {" · "}
                                {training.length} training{" "}
                                {training.length === 1 ? "day" : "days"}
                                {rest > 0 && ` + ${rest} rest`}
                            </>
                        )}
                    </p>
                </div>
                <span className='flex shrink-0 items-center gap-2'>
                    {difficulty && (
                        <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] ${DIFFICULTY_STYLE[difficulty]}`}>
                            {DIFFICULTY_LABEL[difficulty]}
                        </span>
                    )}
                    <span
                        aria-hidden
                        className='text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text'>
                        →
                    </span>
                </span>
            </div>

            {/* the cycle at a glance: a bar per day, lit for training */}
            {days.length > 0 ? (
                <div
                    className='flex gap-1'
                    aria-label={`${training.length} training and ${rest} rest days`}>
                    {days.map(d => (
                        <span
                            key={d.id}
                            title={d.is_rest ? "Rest" : d.name}
                            className={`h-2 min-w-0 flex-1 rounded-full ${
                                d.is_rest ? "bg-surface-2" : "bg-primary"
                            }`}
                        />
                    ))}
                </div>
            ) : (
                <p className='text-xs text-text-muted'>No days yet</p>
            )}

            {program.description && (
                <p className='line-clamp-2 text-sm text-text-muted'>
                    {program.description}
                </p>
            )}
        </Link>
    );
}
