import workJson from '../content/work.json';
import type { WorkEntry } from '../content/schema';

export type { WorkEntry, WorkType } from '../content/schema';

/** Edited in /admin (src/content/work.json). Bullets are the owner's own words. */
export const work = workJson as WorkEntry[];

export const currentRole = work.find((entry) => !entry.end && entry.type === 'Employment') ?? work[0];
