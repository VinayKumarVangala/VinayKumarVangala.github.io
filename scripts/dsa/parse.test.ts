import { describe, it, expect } from 'vitest';
import { codechefStars, parseCodeChef, parseCodeforces, parseLeetCode } from './parse';

describe('DSA platform parsers', () => {
  it('reads LeetCode solved counts, totals and contest rating', () => {
    const stats = parseLeetCode('someone', {
      matchedUser: {
        profile: { ranking: 1000 },
        submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 10 }, { difficulty: 'Easy', count: 6 }, { difficulty: 'Medium', count: 3 }, { difficulty: 'Hard', count: 1 }] },
      },
      userContestRanking: { rating: 1594.22, attendedContestsCount: 4, globalRanking: 99, topPercentage: 25.4 },
      allQuestionsCount: [{ difficulty: 'All', count: 100 }, { difficulty: 'Easy', count: 40 }, { difficulty: 'Medium', count: 40 }, { difficulty: 'Hard', count: 20 }],
    });
    expect(stats?.solved).toEqual({ total: 10, easy: 6, medium: 3, hard: 1 });
    expect(stats?.available.total).toBe(100);
    expect(stats?.contest?.rating).toBe(1594);
    expect(stats?.url).toBe('https://leetcode.com/u/someone/');
  });

  it('returns null for an unknown LeetCode user and omits contests never entered', () => {
    expect(parseLeetCode('x', { matchedUser: null, userContestRanking: null })).toBeNull();
    const noContest = parseLeetCode('x', { matchedUser: {}, userContestRanking: { rating: 1500, attendedContestsCount: 0, globalRanking: 0, topPercentage: 100 } });
    expect(noContest?.contest).toBeNull();
  });

  it('counts distinct accepted Codeforces problems', () => {
    const p = (contestId: number, index: string) => ({ contestId, index, name: `${contestId}${index}` });
    const stats = parseCodeforces(
      'h',
      { rating: 1039, maxRating: 1065, rank: 'newbie', maxRank: 'newbie' },
      [
        { verdict: 'OK', problem: p(1, 'A') },
        { verdict: 'OK', problem: p(1, 'A') },
        { verdict: 'WRONG_ANSWER', problem: p(1, 'B') },
        { verdict: 'OK', problem: p(2, 'C') },
      ],
      [{}, {}, {}],
    );
    expect(stats).toMatchObject({ rating: 1039, solved: 2, contests: 3 });
  });

  it('reads the CodeChef profile page and derives stars', () => {
    const html = '<div class="rating-number">1193</div> ... Highest Rating 1270 ... Total Problems Solved: 110';
    expect(parseCodeChef('h', html)).toEqual({ handle: 'h', url: 'https://www.codechef.com/users/h', rating: 1193, highestRating: 1270, stars: 1, solved: 110 });
    expect(parseCodeChef('h', '<html>not a profile</html>')).toBeNull();
    expect([codechefStars(1399), codechefStars(1400), codechefStars(1850), codechefStars(2600)]).toEqual([1, 2, 4, 7]);
  });
});
