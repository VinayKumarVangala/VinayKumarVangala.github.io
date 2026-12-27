import { describe, it, expect } from 'vitest';
import { mergeCrawl, newestSnapshot, type DsaSnapshot } from './merge';

const NOW = '2026-12-27T10:00:00.000Z';
const previous: DsaSnapshot = {
  platforms: { leetcode: { handle: 'vk' }, codechef: { handle: 'old-handle' } },
  last_synced: '2026-12-16T00:00:00.000Z',
};

describe('merging a crawl', () => {
  it('stores fresh numbers and reports each platform', () => {
    const merged = mergeCrawl(previous, { leetcode: 'vk', codeforces: 'cf' }, { leetcode: { error: '403' }, codeforces: { stats: { handle: 'cf' } } }, NOW);
    expect(merged.platforms).toEqual({ leetcode: { handle: 'vk' }, codeforces: { handle: 'cf' } });
    expect(merged.results).toEqual({ leetcode: { ok: false, message: '403' }, codeforces: { ok: true } });
    expect(merged.last_synced).toBe(NOW);
  });

  it('does not keep numbers that belong to a different handle', () => {
    const merged = mergeCrawl(previous, { codechef: 'new-handle' }, { codechef: { error: '404' } }, NOW);
    expect(merged.platforms).toEqual({});
  });

  it('records a failed attempt without claiming the numbers are fresh', () => {
    const merged = mergeCrawl(previous, { leetcode: 'vk' }, { leetcode: { error: 'timed out' } }, NOW);
    expect(merged.last_synced).toBe(previous.last_synced);
    expect(merged.attempted_at).toBe(NOW);
  });

  it('starts from the most recently refreshed snapshot', () => {
    const published: DsaSnapshot = { platforms: {}, last_synced: '2026-12-20T00:00:00.000Z' };
    expect(newestSnapshot([previous, published, null])).toBe(published);
    expect(newestSnapshot([null])).toEqual({ platforms: {}, last_synced: null });
  });
});
