"use client";

/** A search box with its magnifier beside the text, not under it. */
export function SearchInput({
    value,
    onChange,
    placeholder = "Search",
    className = "",
}: {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    className?: string;
}) {
    return (
        <label
            className={`flex items-center gap-2.5 rounded-xl border border-transparent bg-surface px-3.5 transition-colors focus-within:border-primary focus-within:bg-card ${className}`}>
            <svg
                viewBox='0 0 16 16'
                className='h-4 w-4 shrink-0 text-text-muted'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.75'
                strokeLinecap='round'
                aria-hidden>
                <circle
                    cx='7'
                    cy='7'
                    r='4.5'
                />
                <path d='M10.5 10.5L14 14' />
            </svg>
            <input
                type='text'
                inputMode='search'
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className='min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-text-muted'
            />
            {value && (
                <button
                    type='button'
                    aria-label='Clear search'
                    onClick={() => onChange("")}
                    className='grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface-2 text-[11px] text-text-muted hover:text-text'>
                    ✕
                </button>
            )}
        </label>
    );
}
