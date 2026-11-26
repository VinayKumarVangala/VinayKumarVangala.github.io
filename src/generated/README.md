# Generated Content

This directory contains build-time generated data from the GitHub public API.
Files here are produced by `npm run sync:github` and should NOT be edited manually.

| File | Description |
|---|---|
| `github-profile.json` | Public GitHub user profile metadata |
| `repositories.json` | Discovered public repositories (forks excluded by default) |
| `project-details.json` | README-extracted project metadata |

## Verification

Generated content is distinguishable from manually curated content in `src/data/`.
Owner-authored overrides in `src/data/featured-projects.ts` are preserved during sync.
