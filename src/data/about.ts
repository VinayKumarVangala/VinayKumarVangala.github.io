import { site } from './profile';

/** The owner's own words. Shown verbatim. */
export const objective = site.objective;

export const bio: string | null = site.bio.trim() || null;

export const focusAreas = site.focusAreas;

export const location = site.location;
