# Architecture — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Stack Summary

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 18 + TypeScript | Preferred stack; strict TS; mature ecosystem. |
| Build tool | Vite | Fast dev server, static output, configurable base path for GitHub Pages. |
| Styling | Tailwind CSS | Utility-first; design tokens via CSS variables; small utility bundle. |
| State management | Zustand | Lightweight centralized store for windows, dock, launcher, theme, settings. |
| Icons | Lucide React | Consistent icon system; tree-shakeable; accessible labels. |
| Fonts | Inter / Manrope (UI), JetBrains Mono (mono) | Loaded with font-display=swap; sensible system fallbacks. |
| Markdown (knowledge base) | remark/rehype | Local Markdown article pipeline; no database. |
| Testing | Vitest + React Testing Library | Unit/component tests aligned to repo structure. |
| Lint / Type | ESLint + `tsc --noEmit` | Strict type checks enforced in CI. |

Dependencies are added only when a clear purpose exists (AGENTS.md rule #12). Window drag/resize is implemented natively (mouse + touch + keyboard fallbacks) rather than pulling in react-rnd/dnd-kit unless justified by testing.

## 2. Project Structure (adapted to repo)

```
src/
  app/
    App.tsx
    router.tsx              # hash-based routing (GitHub Pages compatible)
    providers/
  components/
    desktop/                # DesktopShell, Wallpaper, IdentityWidget, TopPanel
    dock/                   # Dock, DockItem, DockTooltip
    launcher/               # Launcher, LauncherSearch, LauncherResults
    windows/                # WindowManager, Window, WindowHeader, WindowControls
    shared/                 # Button, Card, Badge, Spinner, EmptyState, Tooltip
  applications/
    home/
    about/
    experience/
    projects/               # ProjectLaboratory, ProjectGrid, ProjectCard, ProjectDetail
    engineering-lab/
    open-source/
    knowledge-base/
    terminal/
    resume/
    contact/
    settings/
  hooks/
  stores/                   # window store, dock store, theme store, settings store
  data/                     # profile.ts, experience.ts, skills.ts, social-links.ts,
                            # projects.ts, work.ts, education.ts, themes.ts
  generated/                # github-profile.json, repositories.json, project-details.json
  services/                 # github-api client (build-time only)
  utils/
  styles/                   # globals.css with design tokens
  types/
content/
  knowledge/                # Markdown articles
scripts/
  sync-github.ts
  validate-content.ts
public/
  assets/
    wallpaper.*
  resume/
docs/
.github/
  workflows/
    deploy.yml          (v2: build, sync, publish)
    refresh-site.yml    (main: starts deploy.yml on v2 every 6 hours)
```

## 3. Routing Strategy

Hash-based routing (`#/app/home`, `#/app/about`, etc.) is used so GitHub Pages serves `index.html` for all routes without server rewrite rules. Direct navigation, refresh, and deep links do not produce 404s. The base path is configurable in `vite.config.ts` (`/` for the user site).

## 4. State Management Boundaries

- **Window store:** `windowId`, `appId`, `title`, `position`, `dimensions`, `zIndex`, `isOpen`, `isMinimized`, `isMaximized`, `previousPosition`, `previousDimensions`. Centralized; single source of truth for open windows.
- **Dock store:** active application id, minimized application ids, dock visibility, hover state.
- **Launcher store:** open/closed, search query, highlighted result index, recent apps.
- **Theme store:** current theme id, wallpaper, persisted to localStorage.
- **Settings store:** theme, wallpaper, reduced motion, sound (default off), dock visibility, animation intensity, desktop density.

## 5. Window Manager Behaviour

Each application window supports open, close, minimize, maximize, restore, focus, drag, resize, and internal scrolling. Clicking inside a window brings it to foreground (higher z-index). Dragging the header moves the window; dragging content does not. Resizing respects minimum dimensions. Minimized windows remain available from the dock; clicking a dock icon restores. Maximized windows occupy the workspace without covering the top panel or dock. Closing removes the window from the stack. Opening an already-open singleton application focuses the existing instance.

Keyboard shortcuts: Alt+Tab (cycle apps), Escape (close topmost modal/popover), Super (open launcher), Ctrl+Shift+P (command launcher, only if no browser conflict).

## 6. Project Laboratory Data Pipeline (Build-Time)

1. Fetch public GitHub user profile (`VinayKumarVangala`).
2. Fetch public repositories; exclude forks by default.
3. Identify names, descriptions, URLs, languages, stars, topics, last-updated, default branch.
4. Retrieve README content (supporting README.md/.MD/README/README.markdown/README.rst/README.txt).
5. Extract project metadata; inspect targeted files (package manifests, Dockerfiles, workflows, license).
6. Match repositories to `src/data/projects.ts` by name; no category guessing.
7. Validate and normalize; produce static JSON in `src/generated/`.
8. Preserve owner-authored overrides; never overwrite curated descriptions without review.

`npm run sync:github` runs the pipeline. GitHub API rate limits fall back to cached data with a clear message. No tokens embedded in frontend.

## 7. GitHub Pages Deployment

- Vite `base` configurable; static build output deployed to GitHub Pages.
- `.github/workflows/deploy.yml`: on push to deployment branch + manual dispatch; installs from lockfile; lints; type-checks; tests; builds; uploads artifact; deploys with official `actions/deploy-pages`.
- Least-privilege permissions; pinned action versions; no deploy if validation fails.
- Separate optional workflow for GitHub project-data sync.

## 8. Accessibility & Performance Targets

- WCAG 2.2 AA: semantic HTML, keyboard navigation, visible focus, ARIA labels, focus management, reduced motion, sufficient contrast.
- Performance: lazy-load heavy apps, code-split, optimize images, small initial bundle, cache GitHub data, local fallbacks, no layout shifts.
- Lighthouse targets: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 90+.
