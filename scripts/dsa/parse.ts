/** Pure parsers for the problem-solving platforms' public responses, unit-tested with fixtures. */

export interface LeetCodeStats {
  handle: string;
  url: string;
  solved: { total: number; easy: number; medium: number; hard: number };
  available: { total: number; easy: number; medium: number; hard: number };
  ranking: number | null;
  contest: { rating: number; attended: number; globalRanking: number; topPercentage: number } | null;
}

export interface CodeforcesStats {
  handle: string;
  url: string;
  rating: number | null;
  maxRating: number | null;
  rank: string | null;
  maxRank: string | null;
  solved: number;
  contests: number;
}

export interface CodeChefStats {
  handle: string;
  url: string;
  rating: number | null;
  highestRating: number | null;
  stars: number | null;
  solved: number | null;
}

type DifficultyCount = { difficulty: string; count: number };

const byDifficulty = (rows: DifficultyCount[] = []) => {
  const get = (d: string) => rows.find((r) => r.difficulty === d)?.count ?? 0;
  return { total: get('All'), easy: get('Easy'), medium: get('Medium'), hard: get('Hard') };
};

export const parseLeetCode = (
  handle: string,
  data: {
    matchedUser: { profile?: { ranking?: number }; submitStatsGlobal?: { acSubmissionNum?: DifficultyCount[] } } | null;
    userContestRanking: { rating: number; attendedContestsCount: number; globalRanking: number; topPercentage: number } | null;
    allQuestionsCount?: DifficultyCount[];
  },
): LeetCodeStats | null => {
  if (!data.matchedUser) return null;
  const contest = data.userContestRanking;
  return {
    handle,
    url: `https://leetcode.com/u/${handle}/`,
    solved: byDifficulty(data.matchedUser.submitStatsGlobal?.acSubmissionNum),
    available: byDifficulty(data.allQuestionsCount),
    ranking: data.matchedUser.profile?.ranking ?? null,
    contest:
      contest && contest.attendedContestsCount > 0
        ? {
            rating: Math.round(contest.rating),
            attended: contest.attendedContestsCount,
            globalRanking: contest.globalRanking,
            topPercentage: contest.topPercentage,
          }
        : null,
  };
};

export const parseCodeforces = (
  handle: string,
  info: { rating?: number; maxRating?: number; rank?: string; maxRank?: string } | undefined,
  submissions: Array<{ verdict?: string; problem: { contestId?: number; index: string; name: string } }>,
  ratingChanges: unknown[],
): CodeforcesStats | null => {
  if (!info) return null;
  const solved = new Set(submissions.filter((s) => s.verdict === 'OK').map((s) => `${s.problem.contestId ?? s.problem.name}-${s.problem.index}`));
  return {
    handle,
    url: `https://codeforces.com/profile/${handle}`,
    rating: info.rating ?? null,
    maxRating: info.maxRating ?? null,
    rank: info.rank ?? null,
    maxRank: info.maxRank ?? null,
    solved: solved.size,
    contests: ratingChanges.length,
  };
};

/** CodeChef's star bands by rating. */
export const codechefStars = (rating: number) => {
  const bands = [1400, 1600, 1800, 2000, 2200, 2500];
  return bands.filter((b) => rating >= b).length + 1;
};

const numberAfter = (html: string, pattern: RegExp) => {
  const value = html.match(pattern)?.[1];
  return value ? Number(value) : null;
};

/** CodeChef has no public API, so the profile page is read. Every field is optional because the markup can change. */
export const parseCodeChef = (handle: string, html: string): CodeChefStats | null => {
  const rating = numberAfter(html, /class="rating-number"[^>]*>\s*(\d+)/);
  const solved = numberAfter(html, /Total Problems Solved:\s*(\d+)/);
  if (rating === null && solved === null) return null;
  return {
    handle,
    url: `https://www.codechef.com/users/${handle}`,
    rating,
    highestRating: numberAfter(html, /Highest Rating\s*(\d+)/),
    stars: rating === null ? null : codechefStars(rating),
    solved,
  };
};
