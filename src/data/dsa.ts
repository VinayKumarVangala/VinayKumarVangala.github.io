import dsaJson from '../content/dsa.json';
import type { DsaProfiles } from '../content/schema';

export type PracticeProfiles = DsaProfiles;

/** Edited in /admin (src/content/dsa.json). Stats are fetched at build time and daily in CI. */
export const practiceProfiles = dsaJson as DsaProfiles;
