/** The Fortis wordmark: Roman capitals in Cinzel. */
export function Wordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`font-brand font-bold tracking-[0.02em] ${className}`}
            aria-label='Fortis'>
            Fortis
        </span>
    );
}
