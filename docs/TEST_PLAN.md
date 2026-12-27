# Test Plan — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Tooling

- Unit/component tests: Vitest + React Testing Library.
- E2E: Playwright (desktop, tablet, mobile viewports).
- Lint: ESLint.
- Type checks: `tsc --noEmit` (strict).
- Accessibility: axe-core / manual WCAG 2.2 AA review.
- Performance: Lighthouse.

## 2. Desktop Tests

| Area | Test |
|---|---|
| Launcher | Opens via click and Super key; search matches names/aliases/descriptions; Enter opens highlighted; Escape closes; arrow keys navigate; empty state shown. |
| Applications | Each app opens; clicking an already-open app focuses existing instance (no duplicates). |
| Window focus | Clicking inside a window brings it to foreground (higher z-index). |
| Dragging | Dragging header moves window; dragging content does not move it. |
| Minimize / restore | Minimize removes from stack; dock icon restores. |
| Maximize / restore | Maximized window occupies workspace without covering top panel or dock. |
| Close | Close removes window from active stack. |
| Dock state | Active/minimized indicators accurate; dock above other windows; keyboard focusable. |
| Keyboard shortcuts | Alt+Tab cycles apps; Escape closes topmost modal; Super opens launcher. |

## 3. Project Laboratory Tests

| Area | Test |
|---|---|
| Repository discovery | Fetching public repos works; forks excluded by default. |
| README parsing | README content extracted; filename variations supported (README.md/.MD/README/README.markdown/README.rst/README.txt). |
| Missing README | Repository without README handled gracefully (no crash, clear message). |
| Fork filtering | Forks excluded unless configured as meaningful original work. |
| Projects | Every project in `src/content/projects.json` appears; repo links only when the sync matched a repository. |
| Search | Project search filters results correctly. |
| Category filters | Category filters apply and are keyboard accessible. |
| Project detail links | GitHub and README buttons open correct URLs. |
| Broken images | Missing/unsafe preview images fall back gracefully. |
| Rate limiting | GitHub API rate limit falls back to cached data with a clear message. |

## 4. Content Tests

- No undefined profile fields.
- No broken resume link (or placeholder shown when PDF absent).
- No invented metrics; no fabricated dates/responsibilities.
- No missing external URLs (LinkedIn, GitHub, email mailto).
- No misleading experience labels (Employment / Internship / Volunteering / Community clearly distinguished).
- Leadership/community roles from AGENTS.md not displayed unless owner-confirmed.

## 5. Mobile Tests (< 768px)

- No horizontal overflow.
- Navigation works (compact bottom nav / app grid).
- Applications accessible in full-screen views.
- Buttons touch-friendly (adequate size/spacing).
- Content readable; no broken layout.

## 6. Deployment Tests

- Correct base path for user site (`/`) and project site (`/<repo>/`).
- Static assets load.
- Refresh on hash routes works (no 404).
- No missing files in build output.
- GitHub Actions completes successfully (lint, typecheck, test, build, deploy).

## 7. Accessibility Targets (WCAG 2.2 AA)

- Semantic HTML throughout.
- Keyboard navigation for all interactive elements.
- Visible focus indicators.
- Accessible icon labels (aria-label/labelledby).
- ARIA roles where needed; focus management for windows/modals.
- Reduced-motion preference respected.
- Sufficient text contrast (4.5:1 normal, 3:1 large).
- Screen-reader-friendly application names.
- Accessible alternatives to drag-and-drop.

## 8. Performance Targets (Lighthouse)

| Metric | Target |
|---|---|
| Performance | 90+ |
| Accessibility | 95+ |
| Best Practices | 95+ |
| SEO | 90+ |

Treated as optimization goals, not reasons to remove essential functionality.

## 9. Cadence

- Tests run on every push and on `workflow_dispatch` via GitHub Actions.
- Lighthouse run manually before releases; regressions investigated.
- Each major feature tested before being marked complete (AGENTS.md rule #17/20).
