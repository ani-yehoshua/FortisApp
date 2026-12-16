/** The כוח ("strength") mark in heavy Hebrew type and the accent colour. */
export function LogoMark({ className = "" }: { className?: string }) {
    return (
        <span
            lang='he'
            dir='rtl'
            aria-hidden
            className={`font-hebrew font-black leading-none text-accent ${className}`}>
            כוח
        </span>
    );
}

/** The tndn logo: the כוח mark beside the name. */
export function Wordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`inline-flex items-baseline gap-[0.3em] ${className}`}
            aria-label='tndn'>
            <LogoMark />
            <span
                aria-hidden
                className='font-extrabold tracking-[-0.04em]'>
                tndn
            </span>
        </span>
    );
}
