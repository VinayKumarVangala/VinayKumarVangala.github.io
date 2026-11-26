# Deployment — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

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

Triggers: push to deployment branch + `workflow_dispatch` (manual).

Steps:

1. Checkout repository.
2. Install dependencies using the lockfile (`npm ci`).
3. Run linting (`npm run lint`).
4. Run type checks (`npm run typecheck` / `tsc --noEmit`).
5. Run tests (`npm test`).
6. Build the project (`npm run build`).
7. Upload the generated static artifact.
8. Deploy to GitHub Pages using official `actions/deploy-pages`.

Uses least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`). Pinned action versions. Deployment does not proceed if build or validation fails.

## 5. GitHub Actions — Project Data Sync (optional, `.github/workflows/sync-github.yml`)

Separate workflow to refresh GitHub project metadata periodically, with manual execution available. Runs `npm run sync:github`, commits updated `src/generated/` JSON if changed. No tokens embedded in application source; uses repository `GITHUB_TOKEN` or a scoped secret for the sync only.

## 6. Assets

- Wallpaper: locally stored, optimized, under `public/assets/`.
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
