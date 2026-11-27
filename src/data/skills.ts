import skillsJson from '../content/skills.json';
import type { SkillGroup } from '../content/schema';

export type { SkillGroup } from '../content/schema';

/** Edited in /admin (src/content/skills.json). No levels or ratings. */
export const skillGroups = skillsJson as SkillGroup[];
