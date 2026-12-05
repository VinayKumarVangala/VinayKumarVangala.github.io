# Generated content

Written by `npm run sync:github` (`scripts/sync-github.ts`) from the public GitHub API. Do not edit by hand.
The weekly `Sync GitHub Project Data` workflow refreshes and commits these files; the deploy workflow refreshes them before each build.

| File | Contents |
|---|---|
| `github-profile.json` | Profile header: name, bio, follower and repository counts, avatar path |
| `repositories.json` | Owned repositories, forks excluded |
| `project-details.json` | Sanitized README HTML per repository |
| `contributions.json` | Contribution calendar, one year (needs `GITHUB_TOKEN`) |
| `external-contributions.json` | Per repository the owner does not own: commits on any branch, PRs opened and reviewed, issues (needs `GITHUB_TOKEN`) |
| `contribution-sources.json` | Raw per-repository activity, read only by the sync so a repository the token cannot reach (private, from CI) keeps its data. No commit messages or descriptions from private repositories |
| `languages.json` | Language share across owned repositories |
| `org-logo-files.json`, `project-cover-files.json` | Media manifests from `scripts/generate-media-manifest.ts` |

Every file starts with `status: "awaiting_sync"`; the UI hides any section whose data is empty.
