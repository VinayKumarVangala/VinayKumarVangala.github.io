import orgsJson from '../content/orgs.json';
import logoFiles from '../generated/org-logo-files.json';
import type { Org } from '../content/schema';

export type OrgSlug = string;

export interface OrgInfo {
  name: string;
  /** Two characters shown on the placeholder tile until a logo file exists. */
  monogram: string;
}

/** Edited in /admin (src/content/orgs.json); logos live in public/media/orgs/<slug>.<ext>. */
export const orgs: Record<OrgSlug, OrgInfo> = Object.fromEntries((orgsJson as Org[]).map(({ slug, name, monogram }) => [slug, { name, monogram }]));

const availableFiles = logoFiles as Partial<Record<string, string>>;

/** URL of the logo file in public/media/orgs/, or undefined when only the placeholder exists. */
export const orgLogoUrl = (slug: OrgSlug): string | undefined => {
  const file = availableFiles[slug];
  return file ? `${import.meta.env.BASE_URL}media/orgs/${file}` : undefined;
};

const UNKNOWN_ORG: OrgInfo = { name: 'Organisation', monogram: '··' };

export const orgInfo = (slug: OrgSlug): OrgInfo => orgs[slug] ?? UNKNOWN_ORG;
