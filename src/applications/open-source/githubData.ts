import profileJson from '@/generated/github-profile.json';
import contributionsJson from '@/generated/contributions.json';
import externalJson from '@/generated/external-contributions.json';
import languagesJson from '@/generated/languages.json';
import rhythmJson from '@/generated/commit-rhythm.json';

export interface GithubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  followers: number;
  public_repos: number;
  html_url: string;
  avatar: string | null;
  last_synced: string | null;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ExternalContribution {
  repo: string;
  title: string;
  url: string;
  kind: 'pr' | 'issue';
  state: 'merged' | 'open' | 'closed';
  date: string;
}

export interface LanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

export interface MonthlyCommits {
  month: string;
  commits: number;
}

export const githubProfile = profileJson as GithubProfile;

export const contributionWeeks = ((contributionsJson as { weeks?: Array<{ days: ContributionDay[] }> }).weeks ?? []).map((w) => w.days);
export const contributionTotal = (contributionsJson as { total?: number }).total ?? 0;

export const externalContributions = ((externalJson as { items?: ExternalContribution[] }).items ?? []) as ExternalContribution[];

export const languageShares = ((languagesJson as { languages?: LanguageShare[] }).languages ?? []) as LanguageShare[];

const months = ((rhythmJson as { months?: MonthlyCommits[] }).months ?? []) as MonthlyCommits[];
/** Empty when the sync has not run or found no commits, so the chart stays hidden. */
export const commitRhythm = months.some((m) => m.commits > 0) ? months : [];

export const syncedOn = githubProfile.last_synced
  ? new Date(githubProfile.last_synced).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : null;
