import { describe, it, expect } from 'vitest';
import { projects } from './projects';
import { certifications, certificationGroups } from './certifications';
import { work, currentRole } from './work';
import { education } from './education';
import { communityRoles } from './community';
import { skillGroups } from './skills';
import { orgs } from './org-logos';

describe('resume data integrity', () => {
  it('puts every certification in one of the known groups', () => {
    for (const c of certifications) expect(certificationGroups).toContain(c.group);
  });

  it('links every certification to a public https verification page', () => {
    for (const c of certifications) expect(c.url, c.id).toMatch(/^https:\/\//);
  });

  it('uses unique ids', () => {
    for (const list of [projects, certifications, work, education, communityRoles]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('references only registered organisations', () => {
    const slugs = [
      ...work.map((w) => w.orgSlug),
      ...education.map((e) => e.orgSlug),
      ...communityRoles.map((c) => c.orgSlug),
      ...certifications.map((c) => c.issuerSlug),
    ];
    for (const slug of slugs) expect(orgs[slug]).toBeDefined();
  });

  it('stores months as YYYY-MM', () => {
    const months = [...work.flatMap((w) => [w.start, w.end]), ...education.map((e) => e.end)].filter(Boolean);
    for (const m of months) expect(m).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it('marks the Hyderabad City Police role as current', () => {
    expect(currentRole.id).toBe('hyderabad-city-police');
  });

  it('never includes a phone number', () => {
    const text = JSON.stringify({ projects, certifications, work, education, communityRoles, skillGroups });
    expect(text).not.toMatch(/\+91|(^|[^\w])[6-9]\d{4}\s?\d{5}(?!\w)/);
  });
});
