/** A small ring that fills as `value` goes 0 → 1; the fill eases between
 *  values. Children sit in the middle. */
export function ProgressRing({
    value,
    size = 52,
    stroke = 5,
    children,
    className = "",
}: {
    value: number;
    size?: number;
    stroke?: number;
    children?: React.ReactNode;
    className?: string;
}) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const v = Math.max(0, Math.min(1, value || 0));
    return (
        <span
            className={`relative inline-grid shrink-0 place-items-center ${className}`}
            style={{ width: size, height: size }}>
            <svg
                width={size}
                height={size}
                className='-rotate-90'
                aria-hidden>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill='none'
                    stroke='var(--surface-2)'
                    strokeWidth={stroke}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill='none'
                    stroke='var(--primary)'
                    strokeWidth={stroke}
                    strokeLinecap='round'
                    strokeDasharray={c}
                    strokeDashoffset={c * (1 - v)}
                    style={{ transition: "stroke-dashoffset 0.6s ease" }}
                />
            </svg>
            <span className='absolute inset-0 grid place-items-center text-xs font-semibold tabular-nums'>
                {children}
            </span>
        </span>
    );
}
