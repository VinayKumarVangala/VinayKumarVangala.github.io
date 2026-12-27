/** Shared by the build-time sync and the Projects app, so both agree on which repository is which project. */

const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export interface MatchableProject {
  id: string;
  name: string;
  /** Exact repository name when it differs from the project name, or owner/name for a repository someone else owns. */
  repo?: string;
}

/** The project's repository: the explicit `repo` name if set, otherwise a name match ignoring case and punctuation. */
export const matchRepo = <R extends { id: string }>(project: MatchableProject, repos: R[]): R | undefined => {
  if (project.repo) return repos.find((r) => r.id === project.repo);
  const keys = new Set([normalise(project.id), normalise(project.name)]);
  return repos.find((r) => keys.has(normalise(r.id)));
};
