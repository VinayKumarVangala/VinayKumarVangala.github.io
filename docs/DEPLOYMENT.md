# Deployment — VK's Workspace

**Last updated:** 2026-11-27

## 1. GitHub Pages Compatibility

This is a static, client-side React application. GitHub Pages does not execute a custom backend, so:

- No server-side API routes.
- No Node.js runtime after deployment.
- No PHP/Python backend.
- No private server environment variables.
- No database dependency.
- No frontend secrets.
- No client-side password authentication.
- No direct filesystem access.
- No assumptions about server-side form processing.

Static JSON, Markdown, and assets are used. Build-time scripts collect external data (GitHub).

## 2. Vite Configuration

`vite.config.ts` base is configurable:

- User site `https://VinayKumarVangala.github.io/` → `base: "/"`
- Project site `https://VinayKumarVangala.github.io/<repo>/` → `base: "/<repo>/"`

No hardcoded root-relative asset URLs; Vite's base-aware asset handling is used throughout.

## 3. Routing

Hash-based routing is used (`#/app/home`, etc.) so GitHub Pages serves `index.html` for all routes without server rewrite rules. Direct navigation, refresh, and deep links do not produce unexpected 404s.

## 4. GitHub Actions — Deploy (`.github/workflows/deploy.yml`)

Triggers: push to `v2` + `workflow_dispatch` (manual). Pages is set to build from GitHub Actions, and the `github-pages` environment allows the `v2` branch.

Steps:

1. Checkout repository.
2. Install dependencies using the lockfile (`npm ci`).
3. Run linting (`npm run lint`).
4. Run type checks (`npm run typecheck` / `tsc --noEmit`).
5. Run tests (`npm test`).
6. Validate content (`npm run validate:content`).
7. Build the project (`npm run build`), which refreshes GitHub and DSA data first.
8. Upload the generated static artifact.
9. Deploy to GitHub Pages using official `actions/deploy-pages`.

Uses least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`). Pinned action versions. Deployment does not proceed if build or validation fails.

## 5. GitHub Actions — Project Data Sync (optional, `.github/workflows/sync-github.yml`)

Daily, plus manual runs. Runs `npm run sync:github` and `npm run sync:dsa`, and commits `src/generated/` JSON if it changed. No tokens embedded in application source; both workflows use only the built-in `GITHUB_TOKEN`; the repository defines no other secrets.

## 6. Assets

- Wallpaper: optimised copies under `public/media/`; the full-size original stays out of the repository.
- Resume PDF: under `public/resume/` (predictable path); placeholder if absent.
- No dependence on external image services for the primary background.

## 7. Pre-Deployment Checklist

- [ ] Vite base path correct for target (user vs project site).
- [ ] Lint passes.
- [ ] Type checks pass (`tsc --noEmit`).
- [ ] Tests pass.
- [ ] Build produces static output.
- [ ] Resume link valid (or placeholder shown).
- [ ] No secrets committed to frontend.
- [ ] GitHub Pages publishes successfully.
- [ ] Refresh on hash routes works.
