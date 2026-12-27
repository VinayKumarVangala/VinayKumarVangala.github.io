# APP_DESIGN_PLAN.md — VK's Workspace (v2)

Source of truth for what every screen looks like and does. Lives in `docs/`. `AGENTS.md` says how to work; this file says what to build. Read the section for a screen before you touch it. This version replaces v1.

Design intent in one line: **a desktop that introduces a person, where each app is shaped by the content it holds** (a timeline looks like a timeline, a terminal looks like a terminal, a blog looks like a reading page). Same palette family and type system, different surface per app.

---

## 1. Information architecture

### 1.1 Dock (11 apps, final)

| # | id | Label | Lucide icon | What it is |
|---|---|---|---|---|
| 1 | about | About | `User` | Profile sheet: who, education, focus. |
| 2 | experience | Experience | `Milestone` | Chronological timeline with org logos. |
| 3 | projects | Projects | `FolderKanban` | **What I built.** Own work as case studies. |
| 4 | open-source | Open Source | `GitPullRequest` | **What I contribute to.** Other people's repos, community, activity. |
| 5 | dsa | DSA Lab | `Binary` | Visualizers, systems demos, practice log. |
| 6 | stack | Stack | `Layers` | Skills map and credentials. |
| 7 | blog | Blog | `PenLine` | NEW. Articles I publish. |
| 8 | terminal | Terminal | `SquareTerminal` | Real-feeling shell over my real data. |
| 9 | resume | Resume | `FileText` | PDF viewer. |
| 10 | contact | Contact | `Mail` | Studio-style contact screen. |
| 11 | settings | Settings | `Settings` | After a thin divider. |

**The Home app is removed.** Its job moves to the landing screen (section 4). "Show desktop" is a top-panel button and `Super+D`.

### 1.2 Hard separation rules

- **Landing vs About.** Landing greets and launches: name, role line, short intro, calls to action, live "now" widgets. About tells the story: photo, objective, education, focus areas. No sentence or list appears on both. Interest chips live in About only.
- **Projects vs Open Source.** Projects shows repositories I **own** and built: covers, stack by layer, live demos, case-study detail. Open Source shows contributions to repositories I **do not own** (merged or open PRs and issues, found by the build-time sync), community work (Swecha Telangana), the contribution heatmap, and language mix. A repo I own can never appear in Open Source; an organisation's copy of a project I contributed to (for example VForge-Tech/Scout.io) is listed there as a contribution, never as a project card. If there are no external contributions, hide that section; do not pad it with my own repos.
- **Experience vs About.** About holds education summary only. Work, training, internships and community roles live only in Experience.
- **Stack vs Projects.** Stack lists technologies and credentials; it links into projects but does not re-describe them.

### 1.3 Removed or hidden

Knowledge Base (replaced by Blog), Engineering Lab (replaced by Stack), Home app (replaced by landing). **No stub screens on the dock.** A screen that only shows a title and one line (DSA Lab and Stack currently do) must not ship. Set `enabled: false` in the registry until the real screen exists.

---

## 2. Design language

### 2.1 Typography (one system, every screen)

Fonts are self-hosted with `@fontsource-variable/*`. No Google Fonts requests.

| Role | Font | Use |
|---|---|---|
| UI and body | Inter Variable | Everything by default. |
| Technical | JetBrains Mono | Dates, durations, counts, labels, tags, clock, kbd hints, code, terminal. |
| Reading | Source Serif 4 | Blog article body only. Loaded with the Blog chunk. |

Scale (tokens in `globals.css`): 11 / 12 / 13 / 14 / 16 / 20 / 28 / 40 / `clamp(40px, 5vw, 64px)` for display. Line height: display 1.1, headings 1.25, body 1.5, blog 1.75.

| Element | Spec |
|---|---|
| Window title | Inter 13 / 600 |
| Section title | Inter 20 / 600 |
| Card title | Inter 16 / 600 |
| Body | Inter 14 / 400 (never below 14 in a window) |
| Meta label | JetBrains Mono 11 or 12, uppercase, +0.06em tracking, `--color-muted-text` |
| Numbers in stats | JetBrains Mono, tabular |
| Code, terminal | JetBrains Mono 13 or 14, ligatures off |

Rules: every `button`, `input`, `textarea` and `select` inherits the font (`font: inherit`). The terminal prompt currently renders in a proportional font; that is a bug. No third family outside the table. No text-transform tricks to fake a font.

### 2.2 Per-app skins

Each window body carries `data-app="<id>"`. Skins live in `src/styles/skins.css` as CSS-variable overrides built from the palette tokens. Components never hardcode colours.

| App | Skin | Surface and mood |
|---|---|---|
| about | Profile | Graphite surface, faint dot grid, one accent. |
| experience | Chronicle | Darkest graphite, accent spine, logo tiles on raised surface. |
| projects | Gallery | `--color-background-elevated`, cover-led cards, generous spacing. |
| open-source | Git | Dense dashboard, heatmap uses accent in 5 steps. |
| dsa | IDE | Near-black canvas, mono labels, state colours: compare = warning, swap = error, sorted = success, pivot = accent. |
| stack | Atlas | Dark canvas for the graph, grid view on surface. |
| blog | Reader | Reading surface. Dark: off-white text on soft graphite. Toggle "Paper" for a warm light page. Serif body, 68ch measure. |
| terminal | Terminal | Fixed dark scheme in every theme (see 5.8). Not themeable except by the terminal's own setting. |
| resume | Viewer | Neutral grey backdrop with a white page. |
| contact | Studio | Large type, accent used boldly but in small areas, radar graphic. |
| settings | Control panel | Standard surface with a left sidebar. |

Each skin must pass contrast (AA) in Obsidian, Mist, Neon and Classic. Terminal is exempt because it is fixed.

### 2.3 Chrome and controls

- Window title bar 40px, same in every app. Title Inter 13/600, controls 28px hit areas, right aligned.
- Replace the native scrollbars (the arrow buttons in the screenshots) with thin styled scrollbars: `scrollbar-width: thin`, plus a `::-webkit-scrollbar` fallback, track transparent, thumb `--color-border`.
- Custom controls: switch, checkbox, radio card, segmented control, select. No native blue checkboxes.
- Primary button: filled accent, dark text. Secondary: 1px border. Ghost: text only. All have hover, active and focus-visible states.
- Expand arrows are 16px Lucide chevrons that rotate, not large black triangles.
- Tooltips on every icon-only control.

### 2.4 Visible copy rules

The UI speaks to the visitor only. It never describes how it was built or where data came from. Delete: "Project Laboratory (run sync:github to fetch from GitHub)", "curated" badges, "0 star" counters, "Data is drawn from public GitHub information and the owner's resume", "All data sourced from the owner's resume", "Stored at /media/...", "No contact form, submissions cannot be lost". Show stars or counts only when above zero. Show links only when the URL exists.

### 2.5 Motion budget

Motion shows structure or gives feedback. One feature effect per window. Stagger 40 ms, max 8 items. Count-ups run once per open. No WebGL. Every effect has a reduced-motion and a touch fallback. Windows open with a 160 ms scale-and-fade; drag has no animation. Budgets and the React Bits list are in section 7.

### 2.6 Org logos (placeholders until files arrive)

`OrgLogo` (`components/shared/`) takes `slug`, `name`, `size`. It tries `public/media/orgs/<slug>.{png,webp,jpg,svg}`. If the file is missing it renders a placeholder tile: 1px border, `--color-surface-raised` fill, 2-letter monogram in JetBrains Mono, neutral tone. Mapping in `src/data/org-logos.ts` with slugs `hcp-it-cell`, `medapati`, `swecha`, `viswam-ai`, `sv-global`, `c3`, `sdc`, `sarc`, institutions `snist`, `gie`, `st-patricks`, and issuers `aws`, `oracle`, `google-cloud`, `google`, `tryhackme`, `ibm`, `geeksforgeeks`, `coursera`, `udemy`, `letsupgrade`. Move `C3.jpg`, `SDC.jpg`, `SARC.jpg` to `public/media/orgs/`. Dropping a real file in later needs no code change.

---

## 3. Facts (from the resume)

**Identity:** Vangala Vinay Kumar. Hyderabad, Telangana. GitHub `VinayKumarVangala`. LinkedIn `linkedin.com/in/vinay-kumar-vangala`. Email `vinaykumarvangala05@gmail.com`. Never show the phone number.

**Objective (owner's words, verbatim in About):** "Motivated student with a strong interest in applying my technical skills to real-world challenges. I enjoy learning by doing and am excited to be part of a team where I can contribute meaningfully, continue growing, and gain hands-on experience by working on practical solutions and innovative projects."

**Education (end dates only; start dates are not in the resume)**
1. High School (ICSE), St. Patrick's High School, Secunderabad. May 2022.
2. Diploma, Cloud Computing and Big Data, Government Institute of Electronics, Secunderabad. April 2025.
3. B.Tech, Artificial Intelligence and Machine Learning, Sreenidhi Institute of Science and Technology (SNIST), Hyderabad. Expected May 2028.

**Work and training (bullets verbatim from the PDF)**
1. Software Engineer Intern, IT Systems and Automation, Hyderabad City Police, IT Cell. Sep 2026 to present.
2. Infrastructure & Systems Engineering Intern, Medapati Technologies Pvt. Ltd. Jun 2026 to Sep 2026.
3. Community and Open-Source Contributor, Swecha Telangana. Aug 2025 to present.
4. AI and DevOps Tech Lead, VISWAM.ai. May 2025 to Jul 2025.
5. Trainee, SV Global Services Pvt. Ltd. May 2024 to Nov 2024.

**Community and leadership (owner-confirmed):** Vice President, Cloud Community Club (C³), since Mar 2026. Technical Head, Student Developers Community (SDC), since Mar 2026. Public Relations Head, Student Alumni Relations Cell (SARC), since Feb 2026.

**Projects (13):** EZCart; Scout.io; SearchSmart; Gatekeeper; NirmanSetu; Seized Vehicle Auction Management System; NEST; DEXILE; Jeevan Setu; setLedger; GitScore; Corpus Collection Engine; Facial Attendance System. Text is in `src/content/projects.json`.

**Skill groups (9):** Programming Languages; Web Development; Backend & APIs; Query Languages; AI/ML; DevOps & Cloud; Security; Core Concepts; Other Tools.

**Certifications (15):** Cloud & DevOps (4), AI & ML (4), Databases & Cybersecurity (4), Programming & Development (3).

All of this becomes typed data in `src/data/`. A unit test fails when counts drift: 13 projects, 15 certifications, 5 work entries, 3 education entries, 3 community roles.

---

## 4. Landing screen (replaces the Home app)

The landing is the desktop itself. It must make a stranger understand in five seconds who this is, what they do, and where to click, and it should feel like someone is glad you came.

**Current problem:** a flat grey desktop with a centred logo, a name, a chip cloud and "Available". The wallpaper is missing and a light haze covers everything.

**Layout (desktop, 1100px and wider)**
- **Wallpaper:** `public/media/wallpaper.jpg`, full-bleed. A left-to-right scrim (`linear-gradient(90deg, scrim 0.72, scrim 0 70%)`) keeps the text legible and lets the image breathe on the right.
- **Intro block (left, about 55% width, vertically centred, left margin 8vw):**
  1. Eyebrow, mono, accent: `WELCOME TO VK'S WORKSPACE`.
  2. Greeting, mono, muted: "Good morning / afternoon / evening" from the visitor's own clock.
  3. Name, display size, 700, revealed word by word (`BlurText` or `SplitText` style). Text: "Vinay Kumar Vangala".
  4. Role line, 24px, cycling with `RotatingText`: "Software Infrastructure Engineer", "AI/ML student", "Backend and infrastructure", "Open-source contributor". Pause on hover; static first item under reduced motion.
  5. Intro paragraph, max 60ch (copy options below, owner picks).
  6. Buttons: primary "Explore my work" (opens Projects), secondary "See my experience", ghost "Resume". Under them a mono hint: `Press Super to search apps`.
  7. Icon row: GitHub, LinkedIn, Mail with tooltips.
- **Widget column (right, about 35%):** three Plasma-style glass widgets, 16px apart.
  - **Now:** current role, org logo, "since Sep 2026", and below it "B.Tech AIML, SNIST, expected 2028".
  - **Local time:** large mono clock, date, "Hyderabad, IST". Click opens a small calendar popover.
  - **Activity:** last 12 weeks of GitHub contributions as a mini heatmap (from the sync). Hidden when no data.
  - Optional fourth: a count row, "13 projects · 15 credentials · 5 roles", `CountUp`, each opening its app.
  - Widgets are draggable and remember position (localStorage). A reset lives in Settings.
- **Desktop icons (left edge, below the panel):** Terminal, Resume, GitHub, Blog. 72px tiles, labels beneath, single click opens (touch friendly).
- **Windows over the landing:** the landing dims through the scrim. It never unmounts.

**Entrance (once per session, 1.2 s max, any key or click skips it):** wallpaper fades in, panel and dock slide in, name reveals, widgets stagger up. Disabled under reduced motion.

**First visit hint:** a small "Take the 30-second tour" button near the dock. Five coach marks: dock, launcher (Super), window controls, terminal, theme switch. Dismiss once and it never returns.

**Mobile (under 768px):** intro on top, widgets in a horizontal scroll strip, bottom navigation instead of the dock.

**Copy options for the intro (owner chooses; put in `docs/COPY_PROPOSALS.md`):**
- A: "I'm Vinay, an AI/ML student at SNIST who builds backend systems, cloud infrastructure and AI tools. Right now I'm a Software Infrastructure Engineer with the Hyderabad City Police IT Cell, automating field operations and keeping police applications running across Telangana. Pull up a window and look around."
- B: "Hi, I'm Vinay. I build backend services, cloud infrastructure and AI tools, and I'm studying AI/ML at SNIST while working as a Software Infrastructure Engineer with the Hyderabad City Police IT Cell. Take a look around."

Until the owner chooses, use B.

---

## 5. Apps

### 5.1 About: profile sheet (skin: Profile)
Two columns. Left, sticky, 320px: restyled `ProfileCard` with photo (`public/media/profile.jpg`, monogram placeholder if missing), name, "Hyderabad, Telangana", degree line, icon links. Right, scrolling: the objective as a pull-quote in the owner's words; an education stepper with institution logos (three milestones, current degree marked "In progress"); a focus-areas icon grid (the 7 interests already in `profile.ts`, icon and label only). Remove the "Engineering philosophy" paragraph and "Current learning" list unless the owner wrote them, and remove "Community participation" (it lives in Experience). Ask the owner for a short first-person bio paragraph and a photo; see `OWNER_TODO.md`.

### 5.2 Experience: chronological timeline (skin: Chronicle)
The signature screen. Two linked parts in one window.

1. **Career chart (top, about 40% height, desktop only).** A horizontal swimlane timeline.
   - Axis 2022 to 2028 with a zoom toggle "All / 2024 on". A vertical "Today" marker at the current date.
   - Lane 1 **Work and training:** a bar per entry with its `OrgLogo` at the bar start and the role as the label. Bars: HCP Sep 2026 to now, Medapati Jun to Sep 2026, Swecha Aug 2025 to now, VISWAM May to Jul 2025, SV Global May to Nov 2024. Overlaps are visible and meaningful.
   - Lane 2 **Education:** diamond milestones at completion dates (May 2022, Apr 2025, expected May 2028) with institution logos. They are milestones because start dates are not in the resume. The owner can supply start years later, and then they become bars.
   - Lane 3 **Community and leadership:** C³, SDC and SARC as logo chips in a "Roles (dates not set)" cluster at the right.
   - Hover shows a tooltip with role, org and duration. Click selects the entry in the list below and scrolls it into view.
2. **Detail timeline (below, scrollable).** A vertical spine with alternating cards (single column under 900px). Each node: `OrgLogo` on the spine, role, organisation, mono date range, computed duration ("3 mo"), type label. Click or Enter expands the verbatim resume bullets (one open at a time). The spine line draws as the list scrolls (`motion` `useScroll` bound to the window's scroll container). The current role gets a one-time soft ring.

Filter segmented control: All / Work and training / Community and leadership. Keyboard: arrows move between nodes. Under 900px, the chart collapses into a compact horizontal strip of logos.

### 5.3 Projects: gallery and case study (skin: Gallery)
Master-detail in the window, not a modal.
- **Header:** title "Projects", search, category segmented control, grid/list toggle. No dev text.
- **Grid:** the 13 projects as a bento. Each card: generated cover (deterministic pattern from the project id and tokens; a real screenshot at `public/media/projects/<id>.webp` replaces it when present), name, one-line summary (first resume bullet, trimmed at a sentence boundary), a strip of technology icons. `SpotlightCard` hover. Stars and language show only when real and above zero. "View repository" appears only when the sync matched a real repo.
- **Detail pane:** tabs Overview / Stack by layer / Live / README.
  - Overview: the resume bullets and category.
  - Stack by layer: a tidy diagram placing the technologies from the stack line into layers (Client, API and backend, Data, AI/ML, Infra and DevOps, Realtime). The classification is a lookup table in data. It is a derived view of the listed stack, not an invented architecture.
  - Live: an iframe for Hugging Face Spaces or any deployed demo, only when the project has `demoUrl` (Corpus Collection Engine and Gatekeeper were deployed on Spaces per the resume; ask the owner for the URLs). Loads on click, not on page open, with a fallback link.
  - README: sanitized README from the sync. Tab hidden when absent.
- Below the grid, "More repositories": compact table of other owned repos from the sync (name, language, updated). Never lists forks or contribution targets.

### 5.4 Open Source: contributions and community (skin: Git)
A dashboard, deliberately unlike Projects.
- **Header band:** GitHub avatar, name, handle, bio, followers and repo count from the sync, "as of <date>".
- **Contribution heatmap:** 53 x 7, five accent steps, tooltip per day. Fetched at build time in the sync workflow with `GITHUB_TOKEN`. Hidden with no note if unavailable.
- **Contributions to other repositories:** one card per repository I do not own where I committed (on any branch), opened or reviewed a PR, or opened an issue. Repositories come from GitHub search plus the `contributionRepos` list in /admin (branch commits and private repos are not searchable). Card: owner/name (linked unless private), active months, description, counts (commits, PRs merged/open, reviews, issues), language, the branches that hold my commits, and the three latest items. A private copy that shares commits with a public mirror is merged into the mirror. The list scrolls inside the panel. Section hidden when empty.
- **Community card:** Swecha Telangana with logo, role, dates and the three resume bullets.
- **Languages:** one stacked bar across owned repos, with legend and percentages computed from sync data.
- Does not render project cards.

### 5.5 DSA Lab: IDE-style playground (skin: IDE)
Three panes: topic sidebar, canvas, inspector (collapsible on small screens).
- **Visualizers:** sorting (bubble, insertion, selection, merge, quick, heap), searching (linear vs binary with low/mid/high pointers), pathfinding (BFS, DFS, Dijkstra, A* on a drawable grid), BST (insert, search, delete, traversals), stack and queue.
- **Controls:** play, pause, step back, step forward, speed, size, shuffle with seed, reset. Keys: Space, Left, Right.
- **Inspector:** step count, comparisons, swaps, complexity, and a "Reference implementation (Java)" tab. Label it as a reference, not as my solution.
- **Systems demos tab (the crazy ideas that fit):**
  1. *Rate limiter sandbox*, inspired by Gatekeeper: a stream of requests with a slider for attack intensity; token bucket and sliding window limiters show allowed versus dropped requests live.
  2. *Emergency routing*, inspired by Jeevan Setu: Dijkstra on a weighted road grid; click to add congestion and watch the route reroute.
  Both carry the label "Illustrative demo inspired by <project>. Not the project's code."
- **Practice log tab:** reads `src/data/dsa.ts` and `src/generated/dsa-stats.json`. Empty state until the owner provides a LeetCode, GeeksforGeeks or Codeforces handle; no invented counts, streaks or ratings.
- Algorithms are pure generators yielding step records; unit-tested.

### 5.6 Stack: skills map and credentials (skin: Atlas)
Tabs: Skills / Credentials.
- **Skills:** left rail of the 9 categories; right a tile grid of technology icons (`simple-icons`, text fallback). Toggle "Map": a force-directed graph (`d3-force`, SVG) linking each technology to the projects that list it. Click a technology to highlight its projects, click a project to highlight its technologies. All edges derive from data. No percentages, bars or ratings.
- **Credentials:** four shelves of certificate-style cards (issuer logo, title, issuer), issuer filter, `CountUp` total. "Verify" appears only when the data holds a credential URL.

### 5.7 Blog: publish articles (skin: Reader) — NEW
A real publishing flow on a static site.
- **Authoring:** Markdown files in `content/blog/<slug>.md` with frontmatter: `title`, `date` (ISO), `summary`, `tags`, `cover` (optional), `draft` (optional). Drafts are excluded from production builds.
- **Build:** `scripts/build-blog.ts` (run by `npm run build` and `npm run dev`) parses with `gray-matter`, renders with unified (`remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-slug`, `rehype-autolink-headings`, `rehype-highlight`, `rehype-sanitize`, `rehype-stringify`), computes reading time and a table of contents, and writes `src/generated/blog/index.json` plus one HTML file per post. These dependencies are `devDependencies`; no Markdown parser ships to the browser. The script also writes `public/rss.xml` and `public/sitemap-blog.xml`.
- **Scaffold:** `npm run new:post "Title"` creates the file with frontmatter and today's date.
- **Publish:** commit and push; the existing deploy workflow builds and ships it.
- **List view:** a hero card for the latest post, then rows (date in mono, title, summary, tags, reading time). Search and tag filter. Empty state with a designed illustration and a line like "First article is on its way", never fake posts. Ship `content/blog/_template.md` (ignored by the build) that documents the frontmatter.
- **Reader view:** opens in the same window; deep link `#/blog/<slug>`. Source Serif 4 body at 17px, 68ch, line height 1.75. Reading progress bar at the top of the window. Sticky table of contents on wide windows. Copy buttons on code blocks. Heading anchors. Previous and next. "Copy link". A "Paper / Dark" reader toggle. Images lazy-loaded with width and height set.
- **Terminal tie-in:** `blog` lists posts; `blog open <slug>` opens the reader.
- No comments system in v1. A later option is giscus, which uses GitHub Discussions and needs no backend.

### 5.8 Terminal: the real thing (skin: Terminal)
Current problems: white background, proportional prompt font, plain text, no shell behaviour.
- **Look:** fixed dark scheme in every theme (`--terminal-bg` about #0C0F0E at 0.94 alpha with a light backdrop blur, `--terminal-fg` #D6E2D8, `--terminal-dim` #78847C, accent green for the user, a cool blue for the path). JetBrains Mono 14 / 1.5, ligatures off, 16px padding, no card borders, no rounded inner boxes. A slim Konsole-style tab bar with one tab titled `vinay@workspace: ~`. A thin status line at the bottom: current directory, theme, session uptime.
- **Prompt:** `vinay@workspace:~$` with no stray spaces. Block cursor that blinks (static under reduced motion). Typed text selectable; click anywhere focuses input. Output is real DOM text, selectable and copyable.
- **Shell behaviour:** persistent history (localStorage), Up and Down, `!!`, Tab completion with a list on double Tab, Ctrl+L, Ctrl+C (prints `^C`), Ctrl+D (closes the window after confirm), simple pipes into `grep` and `head`, `man <cmd>`, aliases (`ll`, `..`).
- **Virtual filesystem** generated from the data: `~/projects/`, `~/experience/`, `~/education/`, `~/certifications/`, `~/blog/`, `~/contact.txt`, `~/resume.pdf`. `ls` colours directories blue and files white; `cat` prints the real content, wrapped to the terminal width.
- **Commands:** `help`, `ls`, `cd`, `pwd`, `cat`, `tree`, `whoami`, `neofetch`, `open <app>`, `theme <name>`, `blog`, `github`, `contact`, `history`, `clear`, `date`, `echo`, `uname -a`, `uptime`.
- **neofetch:** an ASCII mark on the left and real fields on the right: workspace name, theme, window size, session uptime, current role, repo count from the sync.
- **Errors:** `bash: foo: command not found`, `cat: x: No such file or directory`, as a real shell says it.
- **MOTD on open:** one `TextType` line, then the prompt. Any key skips.
- **Easter eggs (owner's humour, keep them short):** `sudo hire vinay` prints the contact line with a mailto link; `rm -rf /` prints a joking refusal; `cowsay <text>`.
- Window chrome for this app: no inner padding, blurred translucent surface, which gives the Hyprland look.

### 5.9 Resume: viewer (skin: Viewer)
Toolbar (filename, Download as a clearly filled primary button, Open in new tab, Print, zoom). Left, large: the PDF embedded on desktop. Right, narrow: "At a glance" with current role, degree, skills by category, credential count, and jump links into other apps. On mobile, a first-page preview image with Download and Open buttons. Rename the PDF to `public/resume/Vinay-Kumar-Vangala-Resume.pdf` and update every reference. No path text in the UI.

### 5.10 Contact: studio (skin: Studio)
Current problem: a tiny card in a large empty window, with a broken email wrap.
- **Layout:** two columns, full window. Left, big type: "Say hello." at display size, one supporting line in the owner's voice (owner to write; placeholder "I read every message."), then three large channel tiles (Email, LinkedIn, GitHub). Each tile is a 72px-high `SpotlightCard` with icon, label, value on one line (no mid-word wrapping), and actions (Copy with an inline "Copied", Open). `Magnet` hover on the primary action. `DecryptedText` on the email on hover, with an `aria-label` carrying the real text.
- **Right:** a radar graphic (SVG concentric rings pinging from a dot) with "Hyderabad, Telangana", coordinates `17.3850° N, 78.4867° E`, and live local time in IST in mono. Below it, a compact composer: subject presets (Opportunity, Collaboration, Question), message, and a button "Open in my email app" that builds a `mailto:` link, with a line saying it uses the visitor's own mail client.
- **Download vCard:** generates a `.vcf` client-side (name, email, LinkedIn, GitHub, no phone).
- Mobile: single column, tiles first.

### 5.11 Settings: control panel (skin: Control panel)
Current problems: the selected theme button is unreadable (dark text on dark), the check mark and the highlight disagree, native blue checkboxes, an empty Reset card.
- Left sidebar: Appearance, Windows, Dock, Keyboard, Terminal, About this workspace.
- **Appearance:** four theme cards with live mini-previews (selected state is a ring and a check, readable in every theme). Wallpaper preview, scrim strength and blur sliders. Widget layout reset.
- **Windows:** mode Floating / Tiling (stretch goal, see 6), animation intensity, reduced motion, density.
- **Dock:** size, magnification, auto-hide.
- **Keyboard:** reference table of shortcuts.
- **Terminal:** font size, cursor style.
- **About this workspace:** version, commit hash, repository link, licences.
- Reset with a confirmation dialog and a visible button.

---

## 6. Extra ideas (ranked, build only after the core is done)

1. **Live Hugging Face Space demos** inside Projects (needs URLs from the owner).
2. **Tiling window mode** (Hyprland dwindle layout) as a Settings toggle: open windows auto-split the workspace. Strong on-brand idea.
3. **Draggable desktop widgets** that remember their positions.
4. **Command palette** (`Ctrl+Shift+P`) that searches apps, projects, posts, and terminal commands.
5. **Guided tour** of the five coach marks.
6. **vCard download** and the terminal easter eggs.

Rejected: a forced login-screen greeter (the spec says the desktop shows immediately), fake system telemetry, fake guestbook, 3D or WebGL scenes.

---

## 7. React Bits shortlist

Source: reactbits.dev. Use the TypeScript + Tailwind variants. Copy into `src/components/effects/`, read each component's dependencies first, keep licence headers, restyle with our tokens, and lazy-load. If a name has changed on the site, choose the closest equivalent and say so in the commit message.

| Component | Used in | Rule |
|---|---|---|
| `BlurText` or `SplitText` | Landing name | Once. |
| `RotatingText` | Landing role line | Pause on hover. |
| `CountUp` | Landing counts, Stack, Open Source | Once per open. |
| `SpotlightCard` | Projects, Contact tiles, widgets | Off on touch. |
| `GlareHover` | Credential cards, project covers | Faint. |
| `ProfileCard` (restyled) | About | One accent sheen, no rainbow. |
| `Stepper` pattern | About education | Keyboard operable. |
| `AnimatedList` | Open Source rows, terminal history | Entry only. |
| `TextType` | Terminal MOTD | Skippable. |
| `DecryptedText` | Contact email | Accessible label. |
| `Magnet` | Primary buttons on Contact, Resume | 8px max pull. |
| `ClickSpark` | Dock and primary buttons | Optional, tiny. |
| `Noise` | Over the scrim | Static, very low opacity. |
| `LogoLoop` | Stack header strip | Pause on hover. |
| `ScrollReveal`-style fades (`AnimatedContent`, `FadeContent`) | Blog list, Experience nodes | Short. |

Not used: Aurora, Silk, Particles, Dither, Lanyard, any WebGL; `StarBorder` and `ElectricBorder` (too loud).

Budgets: each app chunk under 60 KB gzipped (vendor excluded). Initial JS under 200 KB gzipped. Blog fonts and `rehype-highlight` styles load with the Blog chunk only.

---

## 8. Build order

1. Foundations: wallpaper layer and scrim, theme default and state fix, window sizing and clamping, opaque windows, type tokens and self-hosted fonts, thin scrollbars, custom controls, skins file, `data-app` attribute.
2. Data layer: typed data from the resume, count tests, `OrgLogo`, org logo folder.
3. Landing screen.
4. Experience (chart plus detail timeline).
5. Terminal.
6. Projects, then Open Source (with the sync additions).
7. Contact, Resume, Settings.
8. DSA Lab (algorithms and tests first), then Stack.
9. Blog (build script, list, reader, RSS).
10. Hash routing, mobile layouts, accessibility, performance.
11. Extra ideas from section 6.

One app per commit. After each: screenshots at 1440x900 and 390x844, a Playwright test asserting a string unique to that screen, and chunk sizes.

## 9. Acceptance, per screen

- Its layout and skin differ from every other app, as in section 2.2.
- No invented facts, no dev or data-source copy, no stub content.
- Fonts follow the system in 2.1. Nothing renders in a browser default font.
- Keyboard-only use works; focus is visible; reduced-motion fallback exists.
- Legible in all four themes (Terminal fixed dark).
- No horizontal overflow, no mid-word wrapping of emails, URLs or names.
- Placeholder logos look intentional.