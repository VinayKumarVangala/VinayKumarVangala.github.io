/**
 * Refreshes problem-solving stats for the handles in src/data/dsa.ts into src/generated/dsa-stats.json.
 * Each platform fails on its own and keeps its previous value. A copy goes to public/dsa-stats.json,
 * which the admin page reads to show the result of a reload. `--soft` (used by `npm run build`)
 * only syncs in CI or when SYNC=1, so local builds stay offline.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { practiceProfiles } from '../src/data/dsa';
import { mergeCrawl, newestSnapshot, type CrawlOutcome, type DsaSnapshot, type Platform } from './dsa/merge';
import { parseCodeChef, parseCodeforces, parseLeetCode } from './dsa/parse';

const OUTPUT = join(process.cwd(), 'src', 'generated', 'dsa-stats.json');
const PUBLISHED_COPY = join(process.cwd(), 'public', 'dsa-stats.json');
const PUBLISHED_URL = 'https://vinaykumarvangala.github.io/dsa-stats.json';
const TIMEOUT_MS = 20_000;
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; vk-workspace-build)' };
const log = (message: string) => process.stdout.write(`${message}\n`);

const LEETCODE_QUERY = `query($u: String!) {
  matchedUser(username: $u) { profile { ranking } submitStatsGlobal { acSubmissionNum { difficulty count } } }
  userContestRanking(username: $u) { rating attendedContestsCount globalRanking topPercentage }
  allQuestionsCount { difficulty count }
}`;

const getJson = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), headers: { ...HEADERS, ...(init?.headers ?? {}) } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return (await res.json()) as T;
};

const leetcode = async (handle: string) => {
  const body = await getJson<{ data: Parameters<typeof parseLeetCode>[1] }>('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query: LEETCODE_QUERY, variables: { u: handle } }),
  });
  return parseLeetCode(handle, body.data);
};

const codeforces = async (handle: string) => {
  type Res<T> = { status: string; result: T };
  const info = await getJson<Res<Array<Parameters<typeof parseCodeforces>[1]>>>(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`);
  const status = await getJson<Res<Parameters<typeof parseCodeforces>[2]>>(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}`);
  const rating = await getJson<Res<unknown[]>>(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`);
  return parseCodeforces(handle, info.result[0], status.result, rating.result);
};

const codechef = async (handle: string) => {
  const res = await fetch(`https://www.codechef.com/users/${encodeURIComponent(handle)}`, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${res.status} codechef`);
  return parseCodeChef(handle, await res.text());
};

const readSnapshot = (): DsaSnapshot | null => (existsSync(OUTPUT) ? (JSON.parse(readFileSync(OUTPUT, 'utf-8')) as DsaSnapshot) : null);

const crawl = async (name: Platform, handle: string, fetcher: (h: string) => Promise<{ handle: string } | null>): Promise<[Platform, CrawlOutcome]> => {
  try {
    const stats = await fetcher(handle);
    if (!stats) throw new Error(`no profile for ${handle}`);
    log(`  ${name}: ok`);
    return [name, { stats }];
  } catch (error) {
    const message = (error as Error).message;
    log(`  ${name}: ${message}; previous value kept`);
    return [name, { error: message }];
  }
};

const main = async () => {
  if (process.argv.includes('--soft') && !process.env.CI && process.env.SYNC !== '1') {
    if (existsSync(OUTPUT)) copyFileSync(OUTPUT, PUBLISHED_COPY);
    log('sync-dsa: skipped (runs in CI, or set SYNC=1).');
    return;
  }
  const published = await getJson<DsaSnapshot>(PUBLISHED_URL).catch(() => null);
  const fetchers = { leetcode, codeforces, codechef };
  const outcomes = await Promise.all(
    (Object.keys(fetchers) as Platform[]).flatMap((name) => {
      const handle = practiceProfiles[name];
      return handle ? [crawl(name, handle, fetchers[name])] : [];
    }),
  );
  const merged = mergeCrawl(newestSnapshot([readSnapshot(), published]), practiceProfiles, Object.fromEntries(outcomes), new Date().toISOString());
  const text = `${JSON.stringify(merged, null, 2)}\n`;
  writeFileSync(OUTPUT, text);
  writeFileSync(PUBLISHED_COPY, text);
  log(`sync-dsa: ${Object.values(merged.results ?? {}).filter((r) => r.ok).length} platform(s) refreshed`);
};

main().catch((error: Error) => log(`sync-dsa: ${error.message}`));
