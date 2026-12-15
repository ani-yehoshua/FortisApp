"use client";

import { useState } from "react";
import { createParty, joinParty } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

/** "Create" and "Join" as two buttons; tapping one opens its form right
 *  there, in the same box. */
export function PartyActions({ joinError }: { joinError: boolean }) {
    const [mode, setMode] = useState<"create" | "join" | null>(
        joinError ? "join" : null,
    );
    const input =
        "w-full rounded-xl border border-transparent bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:bg-card";
    const tab = (on: boolean) =>
        `flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            on
                ? "bg-primary text-primary-fg"
                : "border border-border bg-card hover:border-primary"
        }`;

    return (
        <div className='flex flex-col gap-3'>
            <div className='flex gap-2'>
                <button
                    type='button'
                    aria-expanded={mode === "create"}
                    onClick={() =>
                        setMode(m => (m === "create" ? null : "create"))
                    }
                    className={tab(mode === "create")}>
                    <span aria-hidden>＋</span>
                    Create
                </button>
                <button
                    type='button'
                    aria-expanded={mode === "join"}
                    onClick={() => setMode(m => (m === "join" ? null : "join"))}
                    className={tab(mode === "join")}>
                    <span aria-hidden>⇢</span>
                    Join
                </button>
            </div>

            {mode === "create" && (
                <form
                    action={createParty}
                    className='flex animate-drop-in flex-col gap-2 rounded-2xl border border-border bg-card p-4'>
                    <label className='text-sm font-semibold'>
                        Name your party
                    </label>
                    <input
                        name='name'
                        required
                        autoFocus
                        placeholder='e.g. Morning crew'
                        className={input}
                    />
                    <p className='text-xs text-text-muted'>
                        You&apos;ll get a code to share so others can join.
                    </p>
                    <SubmitButton
                        pendingText='Creating…'
                        className='mt-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg disabled:opacity-50'>
                        Create party
                    </SubmitButton>
                </form>
            )}

            {mode === "join" && (
                <form
                    action={joinParty}
                    className='flex animate-drop-in flex-col gap-2 rounded-2xl border border-border bg-card p-4'>
                    <label className='text-sm font-semibold'>
                        Enter a party code
                    </label>
                    <input
                        name='code'
                        required
                        autoFocus
                        autoCapitalize='characters'
                        placeholder='ABC123'
                        className={`${input} text-center font-mono text-lg uppercase tracking-[0.3em]`}
                    />
                    {joinError && (
                        <p className='text-xs text-rose-600 dark:text-rose-400'>
                            That code didn&apos;t work. Check it and try again.
                        </p>
                    )}
                    <SubmitButton
                        pendingText='Joining…'
                        className='mt-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg disabled:opacity-50'>
                        Join party
                    </SubmitButton>
                </form>
            )}
        </div>
    );
}
