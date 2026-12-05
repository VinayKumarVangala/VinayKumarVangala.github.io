import profileJson from '@/generated/github-profile.json';
import contributionsJson from '@/generated/contributions.json';
import externalJson from '@/generated/external-contributions.json';
import languagesJson from '@/generated/languages.json';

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

export interface ActivityItem {
  kind: 'commit' | 'pr' | 'review' | 'issue';
  title: string;
  url: string | null;
  state: 'merged' | 'open' | 'closed' | null;
  date: string;
}

export interface RepoContribution {
  repo: string;
  url: string | null;
  isPrivate: boolean;
  description: string | null;
  language: string | null;
  commits: number;
  branches: string[];
  pullRequests: { merged: number; open: number; closed: number };
  reviews: number;
  issues: number;
  firstActive: string;
  lastActive: string;
  recent: ActivityItem[];
}

export interface LanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

export const githubProfile = profileJson as GithubProfile;

export const contributionWeeks = ((contributionsJson as { weeks?: Array<{ days: ContributionDay[] }> }).weeks ?? []).map((w) => w.days);
export const contributionTotal = (contributionsJson as { total?: number }).total ?? 0;

export const repoContributions = ((externalJson as { repos?: RepoContribution[] }).repos ?? []) as RepoContribution[];

export const languageShares = ((languagesJson as { languages?: LanguageShare[] }).languages ?? []) as LanguageShare[];

export const syncedOn = githubProfile.last_synced
  ? new Date(githubProfile.last_synced).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : null;
