# Implementation Roadmap — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## Approach

Implement incrementally, one phase at a time. Do not implement everything in one pass. After each phase, record: files created, files modified, features implemented, dependencies introduced, tests executed, test results, known limitations, outstanding owner decisions, and next phase.

---

## Phase 0 — Discovery and Planning (Current)

- [x] Inspect repository (empty: AGENTS.md + docx only; no git init yet).
- [x] Read owner resume (`Vangala Vinay Kumar.docx`) and extract authentic profile data.
- [x] Produce documentation: PRD.md, ARCHITECTURE.md, DESIGN_SYSTEM.md, COMPONENT_INVENTORY.md, INTERACTION_SPECIFICATION.md, DATA_SOURCES.md, DEPLOYMENT.md, TEST_PLAN.md, IMPLEMENTATION_ROADMAP.md.
- [ ] Establish requirements and dependencies.
- [ ] Initialize git repository.

**Acceptance:** Approved architecture and complete implementation plan.

**Outstanding owner decisions:**
- Confirm leadership/community roles (C³ VP, SDC, Sree GLUG) before display.
- Confirm featured project list and custom overrides.
- Confirm resume PDF at `public/resume/`.
- Confirm availability status configuration.
- Confirm wallpaper asset.

---

## Phase 1 — Visual Foundation

- Design tokens (CSS variables) per DESIGN_SYSTEM.md.
- Typography (Inter/Manrope + JetBrains Mono) with font-display swap.
- Icons (Lucide React) — consistent set.
- Wallpaper (local, optimized).
- Desktop background.
- Top panel (logo, launcher, app title, clock, theme, GitHub, settings).
- Dock (10 apps, tooltips, active/minimized indicators, hover enlargement).
- Responsive shell (desktop/tablet/mobile).

**Acceptance:** Visually coherent responsive desktop shell.

**Dependencies introduced:** react, react-dom, typescript, vite, tailwindcss, lucide-react, @types/react, @types/node, vite-plugin (if needed).

---

## Phase 2 — Window Management

- Application registry (each app independently registered).
- Window state store (Zustand): windowId, appId, title, position, dimensions, zIndex, isOpen, isMinimized, isMaximized, previousPosition, previousDimensions.
- Focus management (higher z-index on click).
- Drag (header only; content drag excluded).
- Resize (respects minimum dimensions).
- Minimize / restore; maximize / restore.
- Close removes from stack.
- Keyboard controls (Alt+Tab, Escape, Super).
- Default positions/sizes; viewport safety (no inaccessible windows).

**Acceptance:** Stable and predictable window interactions.

---

## Phase 3 — Professional Content

- Home / Overview application.
- About Me application.
- Professional Experience (timeline, expandable entries, verified labels).
- Resume application (PDF download/open; placeholder if absent).
- Contact application (email copy with feedback + fallback, mailto:, LinkedIn, GitHub).

**Acceptance:** Authentic and navigable professional profile.

---

## Phase 4 — Project Laboratory

- GitHub discovery script (`scripts/sync-github.ts`) + `npm run sync:github`.
- README extraction (filename variations; missing README handled).
- Metadata generation → `src/generated/*.json`.
- Project curation (`src/data/featured-projects.ts`); manual overrides preserved.
- Search, category filters, featured/all toggle.
- Project detail windows (only sections with source material; source attribution).
- GitHub / README buttons.

**Acceptance:** Real repository information displayed correctly without fabricated claims.

---

## Phase 5 — Engineering Applications

- Engineering Lab (node-based graph or list-based alternative; no proficiency scores).
- Open Source (GitHub profile, repos, contributions, PRs/issues; graceful fallback).
- Knowledge Base (Markdown articles, search, TOC, syntax highlighting, copy-code, reading time).
- Terminal (simulated command interpreter; safe commands only; no arbitrary execution).

**Acceptance:** Useful and working technical exploration features.

---

## Phase 6 — Customization

- Themes: Obsidian (default), Mist, Neon, Classic; persist to localStorage; switch without refresh.
- Wallpaper options.
- Preferences: reduced motion, sound (default off), dock visibility, animation intensity, desktop density.
- Reset to Defaults with confirmation.

**Acceptance:** Persistent preferences and stable layout.

---

## Phase 7 — Optimization and Release

- Responsive validation across breakpoints.
- Accessibility audit (WCAG 2.2 AA).
- SEO (meta tags, titles, descriptions).
- Lighthouse (targets: Perf 90+, A11y 95+, BP 95+, SEO 90+).
- Automated tests (Vitest + RTL; Playwright E2E).
- GitHub Actions: deploy.yml (+ optional sync-github.yml).
- GitHub Pages deployment.

**Acceptance:** Production-ready static deployment.

---

## Definition of Done (per AGENTS.md §24)

- Desktop visually polished; all app icons, dock, launcher, window manager work.
- All professional information authentic; GitHub repos discovered and curated.
- README-derived project details accurate; project detail views work.
- Terminal commands safe; themes work; mobile navigation works.
- Resume and contact links work; accessibility checks pass; performance optimized.
- Tests pass; GitHub Actions builds and deploys; GitHub Pages serves correctly.
- No secrets or server-only functionality in frontend.
- Documentation complete.
