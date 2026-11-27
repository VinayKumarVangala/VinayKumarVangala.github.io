import projectsJson from '../content/projects.json';
import type { ProjectEntry } from '../content/schema';

export type { ProjectEntry } from '../content/schema';

/** Edited in /admin (src/content/projects.json). */
export const projects = projectsJson as ProjectEntry[];
