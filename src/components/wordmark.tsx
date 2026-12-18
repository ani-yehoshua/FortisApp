import Image from "next/image";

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

/** The flexing-tower logo (public/brand/mark.png, cut out of Logo.jpeg). */
export function LogoMark({
    className = "",
    priority = false,
}: {
    className?: string;
    priority?: boolean;
}) {
    return (
        <Image
            src='/brand/mark.png'
            alt=''
            aria-hidden
            width={640}
            height={465}
            priority={priority}
            className={className}
        />
    );
}
