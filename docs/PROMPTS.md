# PROMPTS.md — task sequence for OpenCode

Paste one prompt at a time, in order. Start a fresh session between prompts if the context gets long. Each prompt assumes `AGENTS.md` and `docs/APP_DESIGN_PLAN.md` are loaded. Do not move on until the previous one ends with the report format from `AGENTS.md` section 7, including screenshots.

---

**1. Foundations: desktop**
Read AGENTS.md section 1 items 1 to 3 and APP_DESIGN_PLAN.md sections 2.1 to 2.3. Fix the wallpaper layer and scrim, make Obsidian the default theme with one source of truth, and fix window default size, centring and clamping. Do not touch any app content. Show screenshots at 1440x900 and 390x844 with a window open.

**2. Foundations: type, skins, controls**
Self-host Inter, JetBrains Mono and Source Serif 4 with @fontsource-variable. Add the type tokens, the `data-app` attribute on window bodies, `src/styles/skins.css` with a skin per app, thin scrollbars, and custom switch, checkbox, radio card, segmented control and buttons. Make every form control inherit the font. Screenshot the Settings app and the Terminal to prove the fonts.

**3. Registry and dock**
Rewrite the registry and dock to the 11 apps in plan section 1.1. Remove the Home app, Knowledge Base and Engineering Lab and their dead code, aliases and tests. Set `enabled: false` for any app without a real screen yet (DSA Lab, Stack, Blog). Update launcher aliases and the tests. Add `Super+D` and a Show desktop button in the top panel.

**4. Data layer**
Parse `public/media/VANGALA VINAY KUMAR.pdf` and the plan's section 3. Create typed data files for education, work, community, projects, skills, certifications. Add the count tests. Build `OrgLogo` and `src/data/org-logos.ts`, move C3, SDC and SARC logos into `public/media/orgs/`. Rename the resume to `public/resume/Vinay-Kumar-Vangala-Resume.pdf` and fix every reference. Write open questions into `docs/OWNER_TODO.md`.

**5. Landing screen**
Implement plan section 4 exactly: intro block, rotating role line, buttons, widget column (Now, Local time, Activity if data exists), desktop icons, entrance sequence, tour hint, mobile layout. Use copy option B. Put both copy options in `docs/COPY_PROPOSALS.md`. Remove the old identity widget and the Availability pill. Screenshot desktop and mobile.

**6. Experience**
Implement plan 5.2: the swimlane career chart with org logos (placeholders) and the detail timeline with the scroll-drawn spine, filter and keyboard support. Add a Playwright test that checks each work entry appears and the chart lanes render. Screenshot both viewports.

**7. Terminal**
Implement plan 5.8 in full: the dark scheme, tab bar, status line, prompt, block cursor, virtual filesystem, command set, history, tab completion, errors, neofetch, MOTD, easter eggs. Add the terminal tests. Screenshot an open session after running `neofetch`, `ls`, `cat experience/hyderabad-city-police.txt` and a bad command.

**8. Projects**
Implement plan 5.3: bento grid with generated covers, master-detail pane with Overview, Stack by layer and README tabs (Live tab only when `demoUrl` exists), search and filters, the More repositories table. Remove all dev and meta copy. Show stars and repo links only when real.

**9. Open Source**
Implement plan 5.4. Extend `scripts/sync-github.ts` for the contribution calendar and for PRs and issues in repos not owned by the user. Build the header band, heatmap, external contributions (hidden when empty), Swecha card, language bar and monthly rhythm chart. It must not list owned projects.

**10. Contact, Resume, Settings**
Implement plan 5.10, 5.9 and 5.11. Contact: big type, channel tiles, radar graphic with IST time, mailto composer, vCard download. Resume: toolbar, embedded PDF, At a glance panel, mobile fallback. Settings: sidebar sections, theme cards with previews, wallpaper sliders, custom controls, a visible Reset with confirmation.

**11. DSA Lab**
Implement algorithms first as pure generators with unit tests (sorting, binary search, BFS, DFS, Dijkstra, A*, BST, stack and queue, token bucket, sliding window, weighted routing). Then the three-pane UI, controls, inspector, Systems demos tab and Practice log empty state, per plan 5.5. Re-enable the app in the registry.

**12. Stack**
Implement plan 5.6: category rail, icon grid, force-directed map (d3-force) built from data, credentials shelves with issuer filter. Re-enable the app.

**13. Blog**
Implement plan 5.7: `scripts/build-blog.ts`, `npm run new:post`, frontmatter format, generated index and HTML, RSS and sitemap, list view with empty state, reader view with progress bar, table of contents, code copy, paper toggle, deep link `#/blog/<slug>`, terminal tie-in, the build test with a fixture post. Ship `content/blog/_template.md` and zero published posts. Re-enable the app.

**14. About**
Implement plan 5.1. Use only the owner's objective text and the focus areas in `profile.ts`. Remove the engineering philosophy, current learning and community blocks. Add the profile photo slot with a monogram fallback.

**15. Routing, mobile, accessibility, performance**
Hash routes `#/app/<id>` and `#/blog/<slug>`. Mobile layouts below 768px for every app with bottom navigation. Run axe, the contrast check across four themes, Lighthouse, and report chunk sizes against the budgets. Fix what fails.

**16. Extras (only after 1 to 15 are verified)**
In this order: Live demo tab with Hugging Face Space URLs from the owner, tiling window mode in Settings, draggable widgets with saved positions, command palette. One per commit.