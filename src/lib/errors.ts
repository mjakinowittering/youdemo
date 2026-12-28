/**
 * Errors in words: what went wrong, said plainly, for the error screen and the
 * export-failed card. The technical message and stack still show underneath.
 */
import { m } from '$lib/paraglide/messages.js';

/** The error's name, from an Error or anything else thrown. */
function nameOf(error: unknown): string {
    return error instanceof Error ? error.name : '';
}

function messageOf(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** What went wrong, for the error screen; recognised errors are explained. */
export function errorReason(error: unknown): string {
    switch (nameOf(error)) {
        case 'NotReadableError':
            return m.error_camera_busy();
        case 'NotAllowedError':
            return m.error_not_allowed();
        case 'NotFoundError':
            return m.error_not_found();
        case 'QuotaExceededError':
            return m.error_no_space();
        default:
            return m.error_unexpected();
    }
}

/** Why an export didn't finish. */
export function exportFailureReason(error: unknown): string {
    const text = `${nameOf(error)} ${messageOf(error)}`.toLowerCase();
    if (text.includes('memory') || nameOf(error) === 'RangeError') {
        return m.export_error_memory();
    }
    if (nameOf(error) === 'QuotaExceededError') {
        return m.export_error_space();
    }
    return m.export_error_write();
}

/** The error, with its stack, as copied by Copy error. */
export function errorDetails(error: unknown): string {
    if (error instanceof Error)
        return `${error.name}: ${error.message}\n${error.stack ?? ''}`.trim();
    return String(error);
}
