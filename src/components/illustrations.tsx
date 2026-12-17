/** Small flat illustrations: line art in the text colour with the palette's
 *  primary as the one fill, so they follow theme and palette. */

type P = { className?: string };

/** A loaded barbell over a soft glow: the login hero. */
export function BarbellArt({ className = "" }: P) {
    return (
        <svg
            viewBox='0 0 240 120'
            className={className}
            fill='none'
            aria-hidden>
            <ellipse
                cx='120'
                cy='64'
                rx='104'
                ry='44'
                fill='var(--glow)'
            />
            <g className='animate-float'>
                <rect
                    x='30'
                    y='58'
                    width='180'
                    height='6'
                    rx='3'
                    fill='currentColor'
                    opacity='0.85'
                />
                {/* left: collar stop, big plate, small plate, clip (heaviest innermost) */}
                <rect
                    x='72'
                    y='52'
                    width='6'
                    height='18'
                    rx='2'
                    fill='currentColor'
                />
                <rect
                    x='58'
                    y='30'
                    width='14'
                    height='62'
                    rx='4'
                    fill='var(--primary)'
                />
                <rect
                    x='46'
                    y='38'
                    width='10'
                    height='46'
                    rx='3'
                    style={{
                        fill: "color-mix(in srgb, var(--primary) 70%, var(--card))",
                    }}
                />
                <rect
                    x='40'
                    y='54'
                    width='4'
                    height='14'
                    rx='1.5'
                    fill='currentColor'
                    opacity='0.85'
                />
                {/* right: the mirror image */}
                <rect
                    x='162'
                    y='52'
                    width='6'
                    height='18'
                    rx='2'
                    fill='currentColor'
                />
                <rect
                    x='168'
                    y='30'
                    width='14'
                    height='62'
                    rx='4'
                    fill='var(--primary)'
                />
                <rect
                    x='184'
                    y='38'
                    width='10'
                    height='46'
                    rx='3'
                    style={{
                        fill: "color-mix(in srgb, var(--primary) 70%, var(--card))",
                    }}
                />
                <rect
                    x='196'
                    y='54'
                    width='4'
                    height='14'
                    rx='1.5'
                    fill='currentColor'
                    opacity='0.85'
                />
            </g>
            {/* sparkles */}
            <path
                d='M120 14v10M115 19h10'
                stroke='var(--primary)'
                strokeWidth='2.5'
                strokeLinecap='round'
            />
            <path
                d='M214 24v6M211 27h6M26 92v6M23 95h6'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                opacity='0.4'
            />
        </svg>
    );
}

/** A calendar page with a check: nothing planned yet. */
export function CalendarArt({ className = "" }: P) {
    return (
        <svg
            viewBox='0 0 96 80'
            className={className}
            fill='none'
            aria-hidden>
            <circle
                cx='48'
                cy='42'
                r='34'
                fill='var(--glow)'
            />
            <rect
                x='22'
                y='18'
                width='52'
                height='46'
                rx='8'
                stroke='currentColor'
                strokeWidth='2.5'
            />
            <path
                d='M22 30h52M36 12v10M60 12v10'
                stroke='currentColor'
                strokeWidth='2.5'
                strokeLinecap='round'
            />
            <circle
                cx='60'
                cy='50'
                r='10'
                fill='var(--primary)'
            />
            <path
                d='M55.5 50.5l3 3 6-6.5'
                stroke='var(--primary-fg)'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeLinejoin='round'
            />
        </svg>
    );
}

/** A clipboard plan: no programs. */
export function PlanArt({ className = "" }: P) {
    return (
        <svg
            viewBox='0 0 96 80'
            className={className}
            fill='none'
            aria-hidden>
            <circle
                cx='48'
                cy='42'
                r='34'
                fill='var(--glow)'
            />
            <rect
                x='28'
                y='14'
                width='40'
                height='54'
                rx='7'
                stroke='currentColor'
                strokeWidth='2.5'
            />
            <rect
                x='38'
                y='10'
                width='20'
                height='9'
                rx='3'
                fill='var(--primary)'
            />
            <path
                d='M37 32h22M37 42h22M37 52h12'
                stroke='currentColor'
                strokeWidth='2.5'
                strokeLinecap='round'
                opacity='0.6'
            />
        </svg>
    );
}

/** A rising chart: no history yet. */
export function ChartArt({ className = "" }: P) {
    return (
        <svg
            viewBox='0 0 96 80'
            className={className}
            fill='none'
            aria-hidden>
            <circle
                cx='48'
                cy='42'
                r='34'
                fill='var(--glow)'
            />
            <path
                d='M22 64h54'
                stroke='currentColor'
                strokeWidth='2.5'
                strokeLinecap='round'
            />
            <rect
                x='28'
                y='46'
                width='10'
                height='18'
                rx='3'
                fill='currentColor'
                opacity='0.35'
            />
            <rect
                x='43'
                y='36'
                width='10'
                height='28'
                rx='3'
                fill='currentColor'
                opacity='0.6'
            />
            <rect
                x='58'
                y='22'
                width='10'
                height='42'
                rx='3'
                fill='var(--primary)'
            />
        </svg>
    );
}

/** Two figures side by side: no parties yet. */
export function PartyArt({ className = "" }: P) {
    return (
        <svg
            viewBox='0 0 96 80'
            className={className}
            fill='none'
            aria-hidden>
            <circle
                cx='48'
                cy='42'
                r='34'
                fill='var(--glow)'
            />
            <circle
                cx='38'
                cy='30'
                r='9'
                stroke='currentColor'
                strokeWidth='2.5'
            />
            <path
                d='M22 64c0-10 7-17 16-17s16 7 16 17'
                stroke='currentColor'
                strokeWidth='2.5'
                strokeLinecap='round'
            />
            <circle
                cx='60'
                cy='34'
                r='8'
                fill='var(--primary)'
            />
            <path
                d='M48 64c1-9 6-14 12-14s12 5 12 14'
                fill='var(--primary)'
            />
        </svg>
    );
}

/** An illustration over a line or two of text, for an empty list. */
export function EmptyState({
    art,
    title,
    children,
}: {
    art: React.ReactNode;
    title: string;
    children?: React.ReactNode;
}) {
    return (
        <div className='flex animate-rise flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-8 text-center'>
            <div className='h-20 w-24 text-text'>{art}</div>
            <p className='text-sm font-semibold'>{title}</p>
            {children && (
                <div className='max-w-xs text-xs text-text-muted'>
                    {children}
                </div>
            )}
        </div>
    );
}
