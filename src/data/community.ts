import communityJson from '../content/community.json';
import type { CommunityRole } from '../content/schema';

export type { CommunityRole } from '../content/schema';

/** Edited in /admin (src/content/community.json). */
export const communityRoles = communityJson as CommunityRole[];
