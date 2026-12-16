/** The tndn logo: כוח ("strength") in heavy Hebrew type and the accent
 *  colour, beside the name. */
export function Wordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`inline-flex items-baseline gap-[0.3em] ${className}`}
            aria-label='tndn'>
            <span
                lang='he'
                dir='rtl'
                aria-hidden
                className='font-hebrew font-black leading-none text-accent'>
                כוח
            </span>
            <span
                aria-hidden
                className='font-extrabold tracking-[-0.04em]'>
                tndn
            </span>
        </span>
    );
}
