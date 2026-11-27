import educationJson from '../content/education.json';
import type { EducationEntry } from '../content/schema';

export type { EducationEntry } from '../content/schema';

/** Edited in /admin (src/content/education.json). */
export const education = educationJson as EducationEntry[];
