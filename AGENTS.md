# AGENTS.md — VK's Workspace (Master Instructions, v3)

You are working on the personal portfolio of **Vinay Kumar Vangala** (GitHub: `VinayKumarVangala`). It is a Linux-desktop-style workspace, hosted as a static site on GitHub Pages. Read this whole file at the start of every session. Where it conflicts with your habits, this file wins.

Companion documents in `docs/`:
- `APP_DESIGN_PLAN.md` — **what to build**: the dock, the landing screen, every app's layout, skin and interactions, the resume facts, the blog system, the build order. Read the section for a screen before you touch it.
- `PROMPTS.md` — the task sequence. Work through it in order.
- `DESIGN_SYSTEM.md`, `INTERACTION_SPECIFICATION.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `DATA_SOURCES.md`, `TEST_PLAN.md` — the rest of the spec.

If two documents disagree, stop and ask the owner. `APP_DESIGN_PLAN.md` overrides the older docs on the dock, layouts, skins and typography. Update the older docs as you go.

---

## 0. How you must work

1. **Small steps.** One task, one concern, one commit. Never rewrite many files in one pass.
2. **Finish a screen before the next.** A screen is finished when it matches its section in the plan, not when its file exists. **Never put a stub on the dock** (a title and one line). If a screen is not built, set `enabled: false` in the registry.
3. **Look before you edit.** Read the file and its neighbours. Search for existing components before creating new ones.
4. **Plan in 3 to 6 lines before coding:** what is wrong, which files change, how you will verify.
5. **Verify with your eyes.** Passing tests and type checks do not mean the UI works. After every UI change run the app, screenshot with Playwright at 1440x900 and 390x844 into `test-artifacts/` (gitignored), open the screenshots, and describe what you see.
6. **Never write "done", "fixed" or "all tests pass" without the output or screenshot that proves it.** Unverified means "not verified".
7. **Stuck after two attempts? Stop** and write what you tried, what you saw, and your best hypothesis. Do not rewrite from scratch.
8. **Dependencies** need a reason in the commit message. Allowed: `motion`, `simple-icons` or `react-icons/si`, `d3-force`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`, `@fontsource-variable/source-serif-4`. Build-time only (`devDependencies`): `gray-matter`, `unified`, `remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-slug`, `rehype-autolink-headings`, `rehype-highlight`, `rehype-sanitize`, `rehype-stringify`. `gsap` only if a copied React Bits component needs it. Forbidden: `three`, `ogl`, `@react-three/*`, any WebGL library.
9. Do not edit `src/data/profile.ts`, `src/data/experience.ts` or the resume PDF's content unless the task says so. Moving or renaming files in `public/media/` is allowed when the plan says so.
10. Keep `docs/TODO.md` and `docs/OWNER_TODO.md` current. No long progress reports.

---

## 1. Defects in the current build (fix in this order, with screenshots)

Observed in the latest screenshots:

1. **Wallpaper missing.** The desktop is flat grey. `public/media/wallpaper.jpg` must render as a fixed full-viewport `<img>` with `object-fit: cover` behind everything, via `import.meta.env.BASE_URL`. A light haze covers the screen; replace it with the scrim described in the plan (`--wallpaper-scrim`, gradient on the landing).
2. **Theme state is broken.** The desktop is in Mist (light) although Obsidian must be the default. In Settings the Obsidian button is highlighted with unreadable dark text while the check mark sits on Mist. One source of truth: `themeStore`. Default `obsidian`. Selected state is a visible ring plus check, readable in all themes. The panel icon must reflect the real theme.
3. **Windows open nearly full-width, flush to the edges, hugging the top panel.** Default size about 70% x 75% of the workspace (landing windows may use 78%), centred, min 480x360, cascade 28px, clamped to the workspace on open, drag, resize and viewport resize.
4. **Stub screens on the dock:** DSA Lab and Stack show a title and one line. Hide them (`enabled: false`) until built.
5. **Dev and meta copy leaks into the UI.** See plan 2.4 for the exact strings. Remove them all. Show stars and counts only when above zero. Show "View repository" only when a repo URL exists.
6. **Open Source repeats Projects** (the same seven items). Apply the separation rules in plan 1.2.
7. **Home and About overlap.** The Home app is removed; the landing replaces it (plan section 4). Interest chips live in About only. Remove "Availability / Online (mock)" everywhere.
8. **Landing is weak:** flat grey, a centred logo, a chip cloud, "Available". Rebuild it per plan section 4.
9. **Terminal is not a terminal:** white background, proportional prompt font (`vinay@workspace :~$` with a stray space), no shell behaviour. Rebuild per plan 5.8.
10. **Typography is inconsistent** across title bars, headings and controls. Implement plan 2.1 (self-hosted fonts, tokens, controls inherit the font).
11. **Native scrollbars with arrow buttons, native blue checkboxes, giant black expand triangles, an empty Reset card in Settings.** Use the custom controls in plan 2.3.
12. **Contact is a small card in an empty window,** with the email wrapping as "gmai / l.com". Rebuild per plan 5.10.
13. **Resume shows the file path and a weak Download button.** Rebuild per plan 5.9.
14. **Experience is five identical cards.** Rebuild as the chart plus timeline in plan 5.2.
15. **No Blog.** Build per plan 5.7.

Do items 1 to 3 first, then the foundations in plan section 8, then the screens in the order given there.

---

## 2. Authenticity rules (non-negotiable)

This must read as one specific engineer's work, not generated output.

**Content**
- Facts come from the resume, `src/data/*`, and the build-time GitHub sync. Plan section 3 lists them. Never invent dates, employers, metrics, proficiency levels, outcomes, testimonials, screenshots, articles or solved-problem counts.
- Never display the phone number.
- Missing fact: show nothing, leave `TODO(owner):` in the data file, and add a line to `docs/OWNER_TODO.md`.
- Copy the owner has not written: propose two options in `docs/COPY_PROPOSALS.md` and use the plan's default meanwhile. Do not publish your own marketing text.
- The blog ships with zero posts and a designed empty state. Never write sample articles into `content/blog/` that build into the site.
- Demos inspired by projects (rate limiter, emergency routing) carry the label "Illustrative demo inspired by <project>. Not the project's code."
- The UI never describes how it was built or where data came from.

**Look and feel**
- No emoji anywhere (UI, code, comments, commits, docs). Icons are Lucide, technology logos are `simple-icons`.
- Classy and restrained: one accent, consistent spacing, no rainbow gradients, glow spam or neon outside the Neon theme.
- Graphics carry information: timelines, relation maps, visualizers, heatmaps, charts from real data. No decorative stock shapes.
- Chips only for real filterable tags. No chip clouds.
- No centred hero stack. Left-aligned, grid-based, dense and useful.
- Radius 4 / 8 / 12 px only. 4px spacing grid. One border style.
- Each app has its own skin and layout (plan 2.2). Same palette family and type system, different feel.
- Placeholders (logos, covers, photo) are tasteful and tokenised, never grey boxes saying "image here".

**Writing and code**
- Write code like a careful human engineer: descriptive names, small functions, comments only where intent is not obvious. No comment restating the line below it. No banner comments.
- No leftovers: `console.log`, commented-out code, unused exports, empty files.
- Banned words in UI copy and docs: seamless, leverage, cutting-edge, passionate, robust, empower, dive into, journey, unlock, delve, elevate, crafted, innovative, revolutionary, comprehensive.
- Commits: imperative, lowercase type prefix, one line, specific. Good: `feat(experience): swimlane career chart with org logo placeholders`.

---

## 3. Typography and skins (summary; the plan has the detail)

- Inter Variable for UI and body. JetBrains Mono for dates, durations, counts, labels, kbd hints, code and terminal. Source Serif 4 for Blog article bodies only. Nothing else.
- Scale 11 / 12 / 13 / 14 / 16 / 20 / 28 / 40 / display clamp. Body in windows is never below 14.
- Every `button`, `input`, `textarea` and `select` uses `font: inherit`.
- Window bodies carry `data-app="<id>"`; skins live in `src/styles/skins.css` as variable overrides built from palette tokens. No raw hex in components. Terminal colours are tokens (`--terminal-*`).

---

## 4. Motion and effects

- Motion shows structure or gives feedback. One feature effect per window. Stagger 40 ms, max 8 items. Count-ups once. No infinite loops except the paused-on-hover logo strip.
- React Bits: TypeScript + Tailwind variants from reactbits.dev, copied into `src/components/effects/`, dependencies checked first, restyled with our tokens, lazy-loaded. The shortlist and banned list are in plan section 7.
- Reduced-motion and touch fallbacks on every effect.
- Canvas 2D or SVG only. No WebGL.
- App chunk under 60 KB gzipped (vendor excluded). Initial JS under 200 KB gzipped. Report chunk sizes after builds.

---

## 5. Tech constraints

- React 18, TypeScript strict, Vite, Tailwind, Zustand, Lucide. Static only: no server code, no secrets in the frontend, GitHub Pages only.
- Vite `base` stays configurable. No root-relative URLs. File names in `public/` have no spaces.
- Window rendering: look the component up by `appId` in the registry, key it by `windowId`, one `Suspense` per window, narrow Zustand selectors. Do not keep window children in refs.
- Drag and resize use pointer events with `setPointerCapture`. Keyboard: `Alt+Arrows` move, `Alt+Shift+Arrows` resize. `Super+D` shows the desktop.
- Colours come only from CSS variables.
- Build-time scripts (`sync-github`, `build-blog`) run in `npm run build` and in CI. The browser never calls the GitHub API.
- Before every commit: `npm run lint && npx tsc --noEmit && npm test`. Before every push: `npm run build`.

---

## 6. Testing

- Keep the store and data tests.
- Data count tests: 7 projects, 15 certifications, 5 work entries, 3 education entries, 3 community roles.
- Playwright asserts content, not presence. Example: Experience contains "Hyderabad City Police" and a timeline node per work entry, and does not contain the landing headline. Do this for every enabled app.
- A smoke test screenshots every app on desktop and mobile and fails on blank or near-uniform output.
- Algorithm tests for each DSA visualizer and each systems demo.
- A blog build test: a fixture post produces the HTML file, the index entry, the RSS item, and drafts are excluded.
- Terminal tests: prompt text has no stray space, `ls`, `cat`, `cd`, history and tab completion work.
- Contrast across four themes (Terminal excepted). An axe pass on the landing, the launcher and one open window.

---

## 7. Reporting

End each task with exactly:

```
Changed: <files, one per line>
Why: <one sentence>
Verified: <commands run, screenshot paths, chunk sizes if relevant>
Not verified / open: <anything unconfirmed>
```

Plain wording. No self-praise, no "successfully", no roadmap recaps. If something is still broken, say so first.

---

## 8. Ask the owner when

- A fact, date, number or piece of copy is missing.
- You need Hugging Face Space URLs, a LeetCode, GeeksforGeeks or Codeforces handle, education start years, a profile photo, or org logo files.
- A design choice changes the spec.
- You want a dependency outside the allowed list.
- Two documents disagree.

Do not guess and move on.