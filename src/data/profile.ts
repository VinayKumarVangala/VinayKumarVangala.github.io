import siteJson from '../content/site.json';
import type { SiteCopy } from '../content/schema';

/** Edited in /admin (src/content/site.json). */
export const site = siteJson as SiteCopy;

export const profile = {
  name: site.name,
  email: site.email,
  socialLinks: site.socialLinks,
  techInterests: site.focusAreas,
};
