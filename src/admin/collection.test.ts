import { describe, it, expect } from 'vitest';
import { COLLECTIONS, validateCollection } from '@/content/schema';
import work from '@/content/work.json';
import orgs from '@/content/orgs.json';
import { cleanItem, emptyItem, moveItem } from './collection';

describe('admin collection helpers', () => {
  it('cleaning the shipped content changes nothing', () => {
    for (const entry of work) expect(cleanItem(COLLECTIONS.work, entry)).toEqual(entry);
  });

  it('drops blank lines and empty optional fields', () => {
    const cleaned = cleanItem(COLLECTIONS.projects, { ...emptyItem(COLLECTIONS.projects), id: 'x', name: ' X ', bullets: ['a', '', ' '], demoUrl: '' });
    expect(cleaned).toEqual({ id: 'x', name: 'X', bullets: ['a'], stack: [], category: [] });
  });

  it('a new empty item fails validation with readable messages', () => {
    const problems = validateCollection(COLLECTIONS.certifications, [cleanItem(COLLECTIONS.certifications, emptyItem(COLLECTIONS.certifications))], orgs.map((o) => o.slug));
    expect(problems).toContain('#1: Title is required');
  });

  it('moves items within bounds only', () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
});
