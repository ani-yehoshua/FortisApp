/** The Fortis wordmark: tight, heavy type. */
export function Wordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`font-extrabold tracking-[-0.04em] ${className}`}
            aria-label='Fortis'>
            Fortis
        </span>
    );
}
