import repositoriesJson from '@/generated/repositories.json';
import detailsJson from '@/generated/project-details.json';
import coverFiles from '@/generated/project-cover-files.json';
import { projects, type ProjectEntry } from '@/data/projects';
import { matchRepo } from '@/lib/repoMatch';

/** A repository from the build-time sync. Forks are already excluded there. */
export interface SyncedRepo {
  id: string;
  repoUrl: string;
  stars: number;
  language: string | null;
  updatedAt: string;
}

interface SyncedDetails {
  readmeHtml?: string;
}

export interface ProjectView extends ProjectEntry {
  summary: string;
  repository?: SyncedRepo;
  coverUrl?: string;
  readmeHtml?: string;
}

const repositories: SyncedRepo[] = ((repositoriesJson as { repositories?: Partial<SyncedRepo>[] }).repositories ?? [])
  .filter((r): r is SyncedRepo => typeof r.id === 'string' && typeof r.repoUrl === 'string')
  .map((r) => ({ ...r, stars: r.stars ?? 0, language: r.language ?? null, updatedAt: r.updatedAt ?? '' }));

const details = ((detailsJson as { projects?: Record<string, SyncedDetails> }).projects ?? {}) as Record<string, SyncedDetails>;

/** First sentence of the first resume bullet. */
export const summarise = (bullet: string) => {
  const match = bullet.match(/^.*?[.!?](?=\s|$)/);
  return (match ? match[0] : bullet).trim();
};

const covers = coverFiles as Partial<Record<string, string>>;

export const projectViews: ProjectView[] = projects.map((project) => {
  const repository = matchRepo(project, repositories);
  const cover = covers[project.id];
  return {
    ...project,
    summary: summarise(project.bullets[0]),
    repository,
    coverUrl: cover ? `${import.meta.env.BASE_URL}media/projects/${cover}` : undefined,
    readmeHtml: repository ? details[repository.id]?.readmeHtml : undefined,
  };
});

const matchedIds = new Set(projectViews.flatMap((p) => (p.repository ? [p.repository.id] : [])));

/** Owned repositories that are not one of the seven resume projects, most recently updated first. */
export const otherRepositories = repositories
  .filter((repo) => !matchedIds.has(repo.id))
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const projectCategories = Array.from(new Set(projects.flatMap((p) => p.category)));

export const matchesQuery = (project: ProjectView, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [project.name, project.subtitle ?? '', ...project.bullets, ...project.stack, ...project.category].some((field) =>
    field.toLowerCase().includes(q),
  );
};
