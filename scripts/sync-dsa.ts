/**
 * Refreshes problem-solving stats for the handles in src/data/dsa.ts into src/generated/dsa-stats.json.
 * Each platform fails on its own and keeps its previous value. `--soft` (used by `npm run build`)
 * only syncs in CI or when SYNC=1, so local builds stay offline.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { practiceProfiles } from '../src/data/dsa';
import { parseCodeChef, parseCodeforces, parseLeetCode } from './dsa/parse';

const OUTPUT = join(process.cwd(), 'src', 'generated', 'dsa-stats.json');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; vk-workspace-build)' };
const log = (message: string) => process.stdout.write(`${message}\n`);

const LEETCODE_QUERY = `query($u: String!) {
  matchedUser(username: $u) { profile { ranking } submitStatsGlobal { acSubmissionNum { difficulty count } } }
  userContestRanking(username: $u) { rating attendedContestsCount globalRanking topPercentage }
  allQuestionsCount { difficulty count }
}`;

const getJson = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(url, { ...init, headers: { ...HEADERS, ...(init?.headers ?? {}) } });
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
  const res = await fetch(`https://www.codechef.com/users/${encodeURIComponent(handle)}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`${res.status} codechef`);
  return parseCodeChef(handle, await res.text());
};

const main = async () => {
  if (process.argv.includes('--soft') && !process.env.CI && process.env.SYNC !== '1') {
    log('sync-dsa: skipped (runs in CI, or set SYNC=1).');
    return;
  }
  const previous = existsSync(OUTPUT) ? (JSON.parse(readFileSync(OUTPUT, 'utf-8')) as { platforms?: Record<string, unknown> }) : {};
  const platforms: Record<string, unknown> = { ...(previous.platforms ?? {}) };
  const jobs: Array<[string, string | undefined, (h: string) => Promise<unknown>]> = [
    ['leetcode', practiceProfiles.leetcode, leetcode],
    ['codeforces', practiceProfiles.codeforces, codeforces],
    ['codechef', practiceProfiles.codechef, codechef],
  ];
  let changed = 0;
  for (const [name, handle, fetcher] of jobs) {
    if (!handle) {
      delete platforms[name];
      continue;
    }
    try {
      const stats = await fetcher(handle);
      if (!stats) throw new Error(`no profile for ${handle}`);
      platforms[name] = stats;
      changed += 1;
      log(`  ${name}: ok`);
    } catch (error) {
      log(`  ${name}: ${(error as Error).message}; previous value kept`);
    }
  }
  writeFileSync(OUTPUT, `${JSON.stringify({ platforms, last_synced: changed ? new Date().toISOString() : (previous as { last_synced?: string }).last_synced ?? null }, null, 2)}\n`);
  log(`sync-dsa: ${changed} platform(s) refreshed`);
};

main().catch((error: Error) => log(`sync-dsa: ${error.message}`));
