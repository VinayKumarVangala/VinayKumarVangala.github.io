import { describe, it, expect } from 'vitest';
import { projects } from './projects';
import { certifications, certificationGroups } from './certifications';
import { work, currentRole } from './work';
import { education } from './education';
import { communityRoles } from './community';
import { skillGroups } from './skills';
import { orgs } from './org-logos';

describe('resume data counts', () => {
  it('has 7 projects', () => expect(projects).toHaveLength(7));
  it('has 18 certifications', () => expect(certifications).toHaveLength(18));
  it('has 5 work entries', () => expect(work).toHaveLength(5));
  it('has 3 education entries', () => expect(education).toHaveLength(3));
  it('has 3 community roles', () => expect(communityRoles).toHaveLength(3));
  it('has 9 skill groups', () => expect(skillGroups).toHaveLength(9));
});

describe('resume data integrity', () => {
  it('splits certifications 5 / 6 / 4 / 3 across the groups', () => {
    const counts = certificationGroups.map((g) => certifications.filter((c) => c.group === g).length);
    expect(counts).toEqual([5, 6, 4, 3]);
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
    expect(text).not.toMatch(/\+91|8121007035/);
  });
});
