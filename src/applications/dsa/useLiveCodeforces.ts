import { useEffect, useState } from 'react';
import type { CodeforcesStats } from './types';

type Api<T> = { status: string; result: T };

/**
 * Codeforces' public API allows browser requests, so its numbers refresh live when the app opens.
 * On any failure the build-time snapshot stays on screen.
 */
export const useLiveCodeforces = (snapshot: CodeforcesStats | undefined) => {
  const [stats, setStats] = useState<CodeforcesStats | null>(null);

  useEffect(() => {
    if (!snapshot) return;
    const controller = new AbortController();
    const get = <T,>(path: string) =>
      fetch(`https://codeforces.com/api/${path}`, { signal: controller.signal }).then((r) => (r.ok ? (r.json() as Promise<Api<T>>) : Promise.reject(r.status)));
    const handle = encodeURIComponent(snapshot.handle);

    Promise.all([
      get<Array<{ rating?: number; maxRating?: number; rank?: string; maxRank?: string }>>(`user.info?handles=${handle}`),
      get<Array<{ verdict?: string; problem: { contestId?: number; index: string; name: string } }>>(`user.status?handle=${handle}`),
      get<unknown[]>(`user.rating?handle=${handle}`),
    ])
      .then(([info, status, rating]) => {
        const user = info.result[0];
        if (!user) return;
        const solved = new Set(status.result.filter((s) => s.verdict === 'OK').map((s) => `${s.problem.contestId ?? s.problem.name}-${s.problem.index}`));
        setStats({
          ...snapshot,
          rating: user.rating ?? null,
          maxRating: user.maxRating ?? null,
          rank: user.rank ?? null,
          maxRank: user.maxRank ?? null,
          solved: solved.size,
          contests: rating.result.length,
        });
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, [snapshot]);

  return { stats };
};
