/**
 * The document title for every moment of the user journey.
 *
 * `+page.svelte` renders the result through `<svelte:head>`, so this module is
 * the only place a title string is spelled out — no component writes
 * `document.title` itself.
 */
import { m } from '$lib/paraglide/messages.js';
import type { AppState, EditorPhase } from '$lib/types.js';

export const APP_NAME = m.app_name();

export interface TitleContext {
    /** Pre-empts the state machine, matching the `hasError` branch in `+page`. */
    hasError?: boolean;
    /** Countdown: seconds remaining. */
    count?: number;
    /** Recording: seconds elapsed. */
    elapsed?: number;
    /** Editor: which phase, and its progress (0–100) while joining or exporting. */
    phase?: EditorPhase;
    progress?: number;
    /** Editor: the Exported notice is showing. */
    exported?: boolean;
}

/** Seconds → `mm:ss`. Also drives the on-screen REC badge in `Recording`. */
export function formatElapsed(totalSeconds: number): string {
    const mm = Math.floor(totalSeconds / 60)
        .toString()
        .padStart(2, '0');
    const ss = Math.floor(totalSeconds % 60)
        .toString()
        .padStart(2, '0');
    return `${mm}:${ss}`;
}

/** `'Editing'` → `'Editing | YouDemo'`. */
function suffixed(text: string): string {
    return m.title_suffixed({ text, app: APP_NAME });
}

export function titleFor(state: AppState, ctx: TitleContext = {}): string {
    const {
        hasError = false,
        count = 3,
        elapsed = 0,
        phase = 'ready',
        progress = 0,
        exported = false
    } = ctx;

    if (hasError) return suffixed(m.title_error());

    switch (state) {
        case 'check':
            return suffixed(m.title_check());
        case 'setup':
            return suffixed(m.title_setup());
        case 'countdown':
            // The number leads, so it survives a truncated tab
            return suffixed(`${count}`);
        case 'recording':
            return suffixed(
                m.title_recording({ elapsed: formatElapsed(elapsed) })
            );
        case 'review':
            return suffixed(m.title_review());
        case 'editor':
            if (phase === 'joining')
                return suffixed(m.title_joining({ progress }));
            if (phase === 'exporting')
                return suffixed(m.title_exporting({ progress }));
            return suffixed(exported ? m.title_exported() : m.title_editing());
    }
}
