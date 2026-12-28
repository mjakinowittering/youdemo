import {
    computeEffectiveDuration,
    effectiveToRawTime,
    resolveSeekTarget
} from '../../src/lib/editorMath';
import { maxKeyframeLag as keyframeLag } from '../../src/lib/remuxPlan';
import type { DeletedRange } from '../../src/lib/types';

import type { Inspection } from './inspect';

/** Largest step between consecutive frames. Throttled or stalled exports show up here. */
export function maxFrameGap(file: Inspection): number {
    const ts = file.frames.map((f) => f.ts).sort((a, b) => a - b);
    let gap = 0;
    for (let i = 1; i < ts.length; i++) gap = Math.max(gap, ts[i] - ts[i - 1]);
    return gap;
}

/** Longest run of consecutive frames showing the same barcode, in seconds: a frozen picture. */
export function longestFreeze(file: Inspection): number {
    let longest = 0;
    let runStart = 0;
    for (let i = 1; i <= file.frames.length; i++) {
        const same =
            i < file.frames.length &&
            file.frames[i].code !== -1 &&
            file.frames[i].code === file.frames[runStart].code;
        if (!same) {
            const end =
                i < file.frames.length
                    ? file.frames[i].ts
                    : file.frames[i - 1].ts;
            longest = Math.max(longest, end - file.frames[runStart].ts);
            runStart = i;
        }
    }
    return longest;
}

/** Share of the export's video packets found byte-for-byte in the takes. 1 = lossless. */
export function losslessShare(file: Inspection, takes: Inspection[]): number {
    const source = new Set(takes.flatMap((t) => t.packets.map((p) => p.hash)));
    const hits = file.packets.filter((p) => source.has(p.hash)).length;
    return file.packets.length ? hits / file.packets.length : 0;
}

/**
 * How long a take lasts on the joined timeline: where its last video frame or
 * audio packet ends, as `takeEnd` in remuxPlan.ts measures it.
 */
export function takeLength(take: Inspection): number {
    const lastFrame = take.frames.at(-1)?.ts ?? 0;
    return Math.max(lastFrame + 1 / 30, take.audio?.end ?? 0);
}

/**
 * Where each take's frames sit on the joined timeline the editor shows: takes
 * back to back, each starting where the previous one ends.
 */
function joinedFrames(takes: Inspection[]): { code: number; joined: number }[] {
    const out: { code: number; joined: number }[] = [];
    let offset = 0;
    for (const take of takes) {
        for (const f of take.frames) {
            if (f.code !== -1)
                out.push({ code: f.code, joined: offset + f.ts });
        }
        offset += takeLength(take);
    }
    return out;
}

/** Longest time a frame of the file sits after its keyframe (see remuxPlan.ts). */
export function maxKeyframeLag(file: Inspection): number {
    return keyframeLag(
        file.packets.map((p) => ({ ts: p.ts, key: p.key, dur: 0 }))
    );
}

export interface ContentReport {
    /** Frames whose barcode couldn't be read or matched to a take frame. */
    unmatched: number;
    /** Largest |actual − expected| joined-timeline time over matched frames, seconds. */
    maxError: number;
    /** Frames showing footage from inside a deleted range (beyond `edge` of its ends). */
    deletedShown: number;
}

/**
 * Decode each exported frame's barcode, find the moment of the recording it
 * shows, and compare with where the edit says it should be.
 */
export function checkContent(
    file: Inspection,
    takes: Inspection[],
    deleted: DeletedRange[],
    // Cuts start on the keyframe nearest the cut, up to ~0.1 s either side.
    edge = 0.15
): ContentReport {
    const source = joinedFrames(takes);
    const joinedDuration = takes.reduce((sum, t) => sum + takeLength(t), 0);
    const first = file.frames[0]?.ts ?? 0;
    const kept = computeEffectiveDuration(joinedDuration, deleted);
    const endCut = deleted.find((d) => d.endTime >= joinedDuration);
    let unmatched = 0;
    let maxError = 0;
    let deletedShown = 0;
    for (const f of file.frames) {
        // Barcodes tick every 10 ms; allow a few ticks for the recorder sampling
        // the screen between its paints.
        let best: { code: number; joined: number } | null = null;
        for (const s of source) {
            if (
                Math.abs(s.code - f.code) <= 3 &&
                (!best ||
                    Math.abs(s.code - f.code) < Math.abs(best.code - f.code))
            ) {
                best = s;
            }
        }
        if (f.code === -1 || !best) {
            unmatched++;
            continue;
        }
        // effectiveToRawTime maps a kept-range boundary onto the start of the
        // deleted span before it; the editor snaps past it the same way. A frame
        // at a seam can sit either side of it, so allow one frame either way.
        // After a cut that runs to the end nothing follows: a frame past the
        // kept length should still show the moment that cut starts.
        const expected = (t: number) =>
            endCut && t >= kept
                ? endCut.startTime
                : resolveSeekTarget(
                      effectiveToRawTime(t, deleted, joinedDuration),
                      deleted
                  );
        // Each kept stretch starts on the keyframe nearest its cut, so the
        // stretches before a seam can run a few frames past where the edit puts
        // it. Looking further than one frame for the seam counts as error, so
        // the total stays under the same bound as everywhere else.
        const error = Math.min(
            ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(
                (n) =>
                    Math.abs(best.joined - expected(f.ts - first + n / 30)) +
                    Math.max(0, Math.abs(n) - 1) / 30
            )
        );
        maxError = Math.max(maxError, error);
        if (
            deleted.some(
                (d) =>
                    best.joined > d.startTime + edge &&
                    best.joined < d.endTime - edge
            )
        ) {
            deletedShown++;
        }
    }
    return { unmatched, maxError, deletedShown };
}
