import { describe, it, expect } from 'vitest';
import { COLLECTIONS, validateCollection, validateSite, type Org, type SiteCopy } from './schema';
import work from './work.json';
import education from './education.json';
import community from './community.json';
import projects from './projects.json';
import certifications from './certifications.json';
import skills from './skills.json';
import orgs from './orgs.json';
import site from './site.json';
import dsa from './dsa.json';

const data: Record<string, Array<Record<string, unknown>>> = { work, education, community, projects, certifications, skills, orgs };
const orgSlugs = (orgs as Org[]).map((o) => o.slug);

/**
 * These are the same checks /admin runs before it commits, so a content edit that
 * would break the site fails CI here instead of reaching the deployed page.
 */
describe('content files', () => {
  for (const [name, spec] of Object.entries(COLLECTIONS)) {
    it(`${spec.file} is valid`, () => {
      expect(validateCollection(spec, data[name], orgSlugs)).toEqual([]);
    });

    it(`${spec.file} is not empty`, () => {
      expect(data[name].length).toBeGreaterThan(0);
    });
  }

  it('site.json is valid and never contains a phone number', () => {
    expect(validateSite(site as SiteCopy)).toEqual([]);
  });

  it('dsa.json holds handles only', () => {
    for (const value of Object.values(dsa)) expect(value).toMatch(/^[\w.-]+$/);
  });
});

describe('schema validation catches bad edits', () => {
  const spec = COLLECTIONS.work;
  const good = { id: 'x', role: 'R', organization: 'O', orgSlug: orgSlugs[0], type: 'Employment', start: '2026-01', bullets: ['Did a thing.'] };

  it('accepts a good entry', () => {
    expect(validateCollection(spec, [good], orgSlugs)).toEqual([]);
  });

  it('rejects missing fields, bad months, unknown logos, empty bullets and duplicate ids', () => {
    const errors = validateCollection(
      spec,
      [
        { ...good, role: '' },
        { ...good, id: 'y', start: '2026-13' },
        { ...good, id: 'z', orgSlug: 'nope' },
        { ...good, id: 'w', bullets: ['ok', ' '] },
        { ...good, id: 'x' },
        { ...good, id: 'v', start: '2026-05', end: '2026-01' },
      ],
      orgSlugs,
    );
    expect(errors.join('\n')).toMatch(/Role is required/);
    expect(errors.join('\n')).toMatch(/Start must be YYYY-MM/);
    expect(errors.join('\n')).toMatch(/no organisation "nope"/);
    expect(errors.join('\n')).toMatch(/Bullets has an empty line/);
    expect(errors.join('\n')).toMatch(/id "x" is used twice/);
    expect(errors.join('\n')).toMatch(/End is before start/);
  });

  it('rejects a phone number in the site copy', () => {
    expect(validateSite({ ...(site as SiteCopy), bio: 'Call me on +91 98765 43210' })).toContain('Looks like a phone number; the site never shows one');
  });
});
