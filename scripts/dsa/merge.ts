export type Platform = 'leetcode' | 'codeforces' | 'codechef';

export interface PlatformResult {
  ok: boolean;
  /** Why the crawl failed; the platform then keeps its previous numbers. */
  message?: string;
}

export interface DsaSnapshot {
  platforms: Partial<Record<Platform, { handle: string }>>;
  /** Last crawl that refreshed at least one platform. */
  last_synced: string | null;
  /** Last crawl, whether or not it refreshed anything. */
  attempted_at?: string;
  results?: Partial<Record<Platform, PlatformResult>>;
}

export type CrawlOutcome = { stats: { handle: string } } | { error: string };

/** The most recently refreshed snapshot, so a failed crawl never falls back to older numbers than the site shows. */
export const newestSnapshot = (snapshots: Array<DsaSnapshot | null>): DsaSnapshot =>
  snapshots
    .filter((s): s is DsaSnapshot => Boolean(s?.platforms))
    .sort((a, b) => (b.last_synced ?? '').localeCompare(a.last_synced ?? ''))[0] ?? { platforms: {}, last_synced: null };

/**
 * Applies one crawl to the previous snapshot. A failed platform keeps its previous numbers unless the
 * handle has changed, because those belong to a different profile. Platforms without an outcome are dropped.
 */
export const mergeCrawl = (
  previous: DsaSnapshot,
  handles: Partial<Record<Platform, string>>,
  outcomes: Partial<Record<Platform, CrawlOutcome>>,
  now: string,
): DsaSnapshot => {
  const platforms: DsaSnapshot['platforms'] = {};
  const results: DsaSnapshot['results'] = {};
  let refreshed = false;
  for (const [name, outcome] of Object.entries(outcomes) as Array<[Platform, CrawlOutcome]>) {
    if ('stats' in outcome) {
      platforms[name] = outcome.stats;
      results[name] = { ok: true };
      refreshed = true;
      continue;
    }
    const kept = previous.platforms[name];
    if (kept && kept.handle === handles[name]) platforms[name] = kept;
    results[name] = { ok: false, message: outcome.error };
  }
  return { platforms, last_synced: refreshed ? now : previous.last_synced, attempted_at: now, results };
};
