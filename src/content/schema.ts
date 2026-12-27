/**
 * Types, validation and form descriptions for everything in src/content/*.json.
 * The site, the unit tests and the /admin editor all use this module, so content that
 * the admin can save is content the build accepts.
 */

export interface Org {
  slug: string;
  name: string;
  monogram: string;
}

export type WorkType = 'Employment' | 'Internship' | 'Training' | 'Community';

export interface WorkEntry {
  id: string;
  role: string;
  organization: string;
  orgSlug: string;
  type: WorkType;
  start: string;
  end?: string;
  bullets: string[];
}

export interface EducationEntry {
  id: string;
  qualification: string;
  field?: string;
  institution: string;
  orgSlug: string;
  location: string;
  start?: string;
  end: string;
  status: 'completed' | 'in-progress';
}

export interface CommunityRole {
  id: string;
  role: string;
  organization: string;
  shortName: string;
  orgSlug: string;
  type: 'Leadership' | 'Community';
  start?: string;
  end?: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  subtitle?: string;
  bullets: string[];
  stack: string[];
  category: string[];
  inProgress?: boolean;
  demoUrl?: string;
  /** The demo's host refuses to be framed, so it is offered as a link only. */
  demoNewTab?: boolean;
  /** Repository name, or owner/name when it belongs to someone else. */
  repo?: string;
}

export const CERTIFICATION_GROUPS = [
  'Cloud & DevOps',
  'Artificial Intelligence & Machine Learning',
  'Cybersecurity',
  'Programming & Development',
] as const;

export type CertificationGroup = (typeof CERTIFICATION_GROUPS)[number];

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issuerSlug: string;
  group: CertificationGroup;
  url?: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  url: string;
  icon: 'github' | 'linkedin' | 'x' | 'medium' | 'mail';
}

export interface SiteCopy {
  name: string;
  email: string;
  location: string;
  socialLinks: SocialLink[];
  focusAreas: string[];
  /** owner/name of repositories you contributed to that GitHub search misses (branch commits, private repos). */
  contributionRepos?: string[];
  /** Names of owned repositories left out of the Projects repository list. */
  hiddenRepos?: string[];
  objective: string;
  bio: string;
  landing: { intro: string };
  contact: { supportLine: string };
}

export interface DsaProfiles {
  leetcode?: string;
  codeforces?: string;
  codechef?: string;
}

/* ---------- Form descriptions for the admin editor ---------- */

export type FieldKind = 'text' | 'textarea' | 'month' | 'url' | 'list' | 'select' | 'checkbox' | 'org';

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  options?: readonly string[];
  help?: string;
}

const MONTH_HELP = 'YYYY-MM, for example 2026-09';

export interface CollectionSpec {
  file: string;
  label: string;
  /** Field shown as the row title in the list. */
  titleKey: string;
  subtitleKey?: string;
  fields: Field[];
}

export const COLLECTIONS: Record<string, CollectionSpec> = {
  work: {
    file: 'work.json',
    label: 'Experience',
    titleKey: 'role',
    subtitleKey: 'organization',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true, help: 'lowercase-with-dashes, unique' },
      { key: 'role', label: 'Role', kind: 'text', required: true },
      { key: 'organization', label: 'Organisation', kind: 'text', required: true },
      { key: 'orgSlug', label: 'Logo', kind: 'org', required: true },
      { key: 'type', label: 'Type', kind: 'select', required: true, options: ['Employment', 'Internship', 'Training', 'Community'] },
      { key: 'start', label: 'Start', kind: 'month', required: true, help: MONTH_HELP },
      { key: 'end', label: 'End', kind: 'month', help: `${MONTH_HELP}. Leave empty while current.` },
      { key: 'bullets', label: 'Bullets', kind: 'list', required: true, help: 'One per line' },
    ],
  },
  education: {
    file: 'education.json',
    label: 'Education',
    titleKey: 'qualification',
    subtitleKey: 'institution',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true },
      { key: 'qualification', label: 'Qualification', kind: 'text', required: true },
      { key: 'field', label: 'Field', kind: 'text' },
      { key: 'institution', label: 'Institution', kind: 'text', required: true },
      { key: 'orgSlug', label: 'Logo', kind: 'org', required: true },
      { key: 'location', label: 'Location', kind: 'text', required: true },
      { key: 'start', label: 'Start', kind: 'month', help: MONTH_HELP },
      { key: 'end', label: 'End (or expected)', kind: 'month', required: true, help: MONTH_HELP },
      { key: 'status', label: 'Status', kind: 'select', required: true, options: ['completed', 'in-progress'] },
    ],
  },
  community: {
    file: 'community.json',
    label: 'Community roles',
    titleKey: 'role',
    subtitleKey: 'organization',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true },
      { key: 'role', label: 'Role', kind: 'text', required: true },
      { key: 'organization', label: 'Organisation', kind: 'text', required: true },
      { key: 'shortName', label: 'Short name', kind: 'text', required: true },
      { key: 'orgSlug', label: 'Logo', kind: 'org', required: true },
      { key: 'type', label: 'Type', kind: 'select', required: true, options: ['Leadership', 'Community'] },
      { key: 'start', label: 'Start', kind: 'month', help: MONTH_HELP },
      { key: 'end', label: 'End', kind: 'month', help: MONTH_HELP },
    ],
  },
  projects: {
    file: 'projects.json',
    label: 'Projects',
    titleKey: 'name',
    subtitleKey: 'subtitle',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true },
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'subtitle', label: 'Subtitle', kind: 'text' },
      { key: 'bullets', label: 'Bullets', kind: 'list', required: true, help: 'One per line. The first sentence becomes the card summary.' },
      { key: 'stack', label: 'Stack', kind: 'list', required: true, help: 'One technology per line' },
      { key: 'category', label: 'Categories', kind: 'list', required: true, help: 'One per line, e.g. AI/ML' },
      { key: 'repo', label: 'GitHub repository name', kind: 'text', help: 'Only if it differs from the project name. Use owner/name for a repository you do not own.' },
      { key: 'demoUrl', label: 'Live demo URL', kind: 'url' },
      { key: 'demoNewTab', label: 'Demo opens only in a new tab', kind: 'checkbox' },
      { key: 'inProgress', label: 'In progress', kind: 'checkbox' },
    ],
  },
  certifications: {
    file: 'certifications.json',
    label: 'Certifications',
    titleKey: 'title',
    subtitleKey: 'issuer',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true },
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'issuer', label: 'Issuer', kind: 'text', required: true },
      { key: 'issuerSlug', label: 'Issuer logo', kind: 'org', required: true },
      { key: 'group', label: 'Group', kind: 'select', required: true, options: CERTIFICATION_GROUPS },
      { key: 'url', label: 'Verification URL', kind: 'url' },
    ],
  },
  skills: {
    file: 'skills.json',
    label: 'Skills',
    titleKey: 'label',
    fields: [
      { key: 'id', label: 'ID', kind: 'text', required: true },
      { key: 'label', label: 'Category', kind: 'text', required: true },
      { key: 'items', label: 'Skills', kind: 'list', required: true, help: 'One per line' },
    ],
  },
  orgs: {
    file: 'orgs.json',
    label: 'Organisations and logos',
    titleKey: 'name',
    subtitleKey: 'slug',
    fields: [
      { key: 'slug', label: 'Slug', kind: 'text', required: true, help: 'lowercase-with-dashes; the logo file is public/media/orgs/<slug>.png' },
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'monogram', label: 'Monogram', kind: 'text', required: true, help: 'Two characters shown until a logo is uploaded' },
    ],
  },
};

/* ---------- Validation ---------- */

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const URL_PATTERN = /^(https:\/\/|mailto:)/;

const isEmpty = (value: unknown) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

/** Problems with one item, as human-readable messages. Empty means valid. */
export const validateItem = (spec: CollectionSpec, item: Record<string, unknown>, orgSlugs: string[]): string[] => {
  const errors: string[] = [];
  for (const field of spec.fields) {
    const value = item[field.key];
    if (isEmpty(value)) {
      if (field.required) errors.push(`${field.label} is required`);
      continue;
    }
    if ((field.key === 'id' || field.key === 'slug') && !SLUG.test(String(value))) errors.push(`${field.label} must be lowercase-with-dashes`);
    if (field.kind === 'month' && !MONTH.test(String(value))) errors.push(`${field.label} must be YYYY-MM`);
    if (field.kind === 'url' && !URL_PATTERN.test(String(value))) errors.push(`${field.label} must start with https://`);
    if (field.kind === 'select' && field.options && !field.options.includes(String(value))) errors.push(`${field.label} must be one of ${field.options.join(', ')}`);
    if (field.kind === 'list' && (!Array.isArray(value) || value.some((v) => typeof v !== 'string' || !v.trim()))) errors.push(`${field.label} has an empty line`);
    if (field.kind === 'org' && !orgSlugs.includes(String(value))) errors.push(`${field.label}: no organisation "${String(value)}" (add it under Organisations)`);
  }
  if (typeof item.start === 'string' && typeof item.end === 'string' && item.end && item.start > item.end) errors.push('End is before start');
  return errors;
};

export const validateCollection = (spec: CollectionSpec, items: Array<Record<string, unknown>>, orgSlugs: string[]) => {
  const errors: string[] = [];
  const idKey = spec.fields.some((f) => f.key === 'slug') ? 'slug' : 'id';
  const seen = new Set<string>();
  items.forEach((item, index) => {
    const name = String(item[spec.titleKey] || `#${index + 1}`);
    for (const message of validateItem(spec, item, orgSlugs)) errors.push(`${name}: ${message}`);
    const id = String(item[idKey] ?? '');
    if (seen.has(id)) errors.push(`${name}: ${idKey} "${id}" is used twice`);
    seen.add(id);
  });
  return errors;
};

export const validateSite = (site: SiteCopy): string[] => {
  const errors: string[] = [];
  for (const key of ['name', 'email', 'location', 'objective'] as const) if (!site[key]?.trim()) errors.push(`${key} is required`);
  if (!site.landing?.intro?.trim()) errors.push('Landing intro is required');
  for (const repo of site.contributionRepos ?? []) if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) errors.push(`Contribution repository "${repo}" must look like owner/name`);
  for (const repo of site.hiddenRepos ?? []) if (!/^[\w.-]+$/.test(repo)) errors.push(`Hidden repository "${repo}" must be a repository name without the owner`);
  for (const link of site.socialLinks ?? []) if (!URL_PATTERN.test(link.url)) errors.push(`${link.label} link must start with https:// or mailto:`);
  if (/\+?\d[\d\s-]{8,}\d/.test(JSON.stringify(site))) errors.push('Looks like a phone number; the site never shows one');
  return errors;
};
