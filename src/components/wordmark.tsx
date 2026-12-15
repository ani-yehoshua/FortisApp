/** The Just Lift wordmark: tight, heavy type with "Lift" in the accent. */
export function Wordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`font-extrabold tracking-[-0.04em] ${className}`}
            aria-label='Just Lift'>
            Just<span className='text-accent'>Lift</span>
        </span>
    );
}
