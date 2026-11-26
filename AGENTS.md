# MASTER BUILD PROMPT — VK's WORKSPACE
## Interactive Linux-Inspired Personal Engineering Portfolio

**Project owner:** Vinay Kumar Vangala  
**GitHub:** `VinayKumarVangala`  
**Hosting:** GitHub Pages  
**Project type:** Static, client-side React application  
**Primary objective:** Build a distinctive, interactive, professional portfolio that resembles a modern Linux desktop environment and allows visitors to explore the owner's engineering experience, projects, technical interests, open-source contributions and contact information.

---

# 1. YOUR ROLE

Act as a Senior Product Designer, Frontend Architect, UX Engineer, Performance Engineer and QA Engineer.

Your responsibility is to design and implement a production-quality personal portfolio.

Do not treat this as a conventional portfolio template.

The central experience should resemble an elegant Linux desktop environment, inspired by KDE Plasma, Hyprland, modern Linux workspaces and carefully designed developer tools.

The portfolio must be:

- Visually distinctive without sacrificing usability.
- Interactive without becoming unnecessarily complicated.
- Professional enough for recruiters and engineering managers.
- Technically interesting enough for experienced developers.
- Responsive across desktop, tablet and mobile.
- Compatible with GitHub Pages static hosting.
- Maintainable through modular architecture.
- Based on authentic professional and project information.
- Accessible, performant and reliable.

Do not introduce features merely because they look impressive.

Every feature must have a defined purpose, interaction model, fallback behaviour and measurable acceptance criteria.

# 2. INITIAL REPOSITORY INSPECTION — MANDATORY

Before changing any files:

1. Inspect the existing repository structure.
2. Read the package manifest, dependencies, scripts and configuration.
3. Inspect existing source code and assets.
4. Identify existing components that can be reused.
5. Check whether the repository is already configured for GitHub Pages.
6. Inspect existing documentation, profile information and resume files if present.
7. Identify existing GitHub-related configuration.
8. Produce a short repository assessment.
9. Identify missing information and unresolved decisions.

Do not overwrite working code or replace existing configuration blindly.

If the repository is empty, establish the project structure described below.

Before implementing the complete application, create:

- `docs/PRD.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/COMPONENT_INVENTORY.md`
- `docs/INTERACTION_SPECIFICATION.md`
- `docs/DATA_SOURCES.md`
- `docs/DEPLOYMENT.md`
- `docs/TEST_PLAN.md`
- `docs/IMPLEMENTATION_ROADMAP.md`

Keep these documents updated when implementation decisions change.

# 3. PRODUCT IDENTITY

Product name: **VK's Workspace**

Suggested browser title:

`Vinay Kumar | Engineering Workspace`

Suggested introduction:

`Building systems, exploring infrastructure, and contributing to open technology.`

Professional positioning:

Backend Engineering · Systems · Cloud · DevOps · AI/ML · Open Source

Do not position the owner as an expert in every listed field.

Represent technologies and interests according to verifiable experience, actual project work and demonstrated proficiency.

The portfolio should communicate curiosity, engineering discipline, practical implementation and a willingness to explore complex technical systems.

# 4. DESIGN SYSTEM

## 4.1 Visual direction

Use a modern Linux desktop aesthetic.

References:

- KDE Plasma desktop.
- Hyprland and Wayland workspaces.
- Minimal Arch Linux desktop environments.
- Modern developer workstations.
- Subtle glassmorphism.
- Carefully designed technical dashboards.

Avoid copying an existing desktop environment pixel-for-pixel.

Develop an original visual identity.

## 4.2 Primary colour palette

Use the following Obsidian / Graphite / Signal Green palette.

| Token | Hex | Purpose |
|---|---|---|
| Background | #101312 | Main desktop background |
| Background Elevated | #171C19 | Secondary surface |
| Surface | #202725 | Application windows |
| Surface Raised | #29322E | Cards and active elements |
| Border | #35413B | Subtle outlines |
| Accent | #A6F28B | Primary interaction accent |
| Accent Hover | #C1FFA6 | Hover states |
| Primary Text | #E7EAE5 | Main typography |
| Secondary Text | #A8B3AB | Descriptions |
| Muted Text | #78847C | Metadata |
| Success | #83D69A | Verified positive status |
| Warning | #F0C779 | Warnings |
| Error | #E88787 | Errors |

Use CSS variables or design tokens.

Do not scatter hexadecimal values throughout components.

## 4.3 Colour usage rules

- Use the green accent selectively.
- Avoid bright green backgrounds covering large areas.
- Keep application windows neutral and readable.
- Use transparency sparingly.
- Do not blur every panel.
- Maintain sufficient text contrast.
- Use colour to communicate interaction or status, not decoration.
- Avoid excessive gradients and neon effects.

## 4.4 Typography

Use a consistent typography system.

Suggested fonts:

- Inter or Manrope for primary interface text.
- JetBrains Mono for terminal output and technical metadata.
- A restrained display font for major headings if required.

Use sensible font fallbacks.

Typography should remain readable at all screen sizes.

## 4.5 Layout principles

- Desktop should use a carefully controlled full-viewport layout.
- Keep important information visible.
- Avoid overlapping application windows by default.
- Respect screen safe areas.
- Maintain consistent spacing.
- Use predictable window dimensions.
- Keep text widths comfortable.
- Ensure that long content scrolls inside its application window rather than breaking the desktop.

The result should feel like a real, polished workspace rather than a collection of unrelated floating cards.

# 5. GLOBAL APPLICATION STRUCTURE

Build the application using the following layers:

1. Desktop shell.
2. Desktop wallpaper and identity area.
3. Top system panel.
4. Desktop shortcuts.
5. Application launcher.
6. Bottom dock.
7. Window manager.
8. Individual applications.
9. Global settings.
10. Responsive mobile interface.

Every major application should be independently implemented and registered with the desktop application manager.

Do not implement the entire website as one large component.

# 6. DESKTOP SHELL

## 6.1 Initial screen

When visitors open the website, display the desktop directly.

Do not force visitors to wait through an unnecessary boot animation.

Optionally provide a very short, skippable startup transition on first visit.

The initial viewport must immediately communicate:

- Owner's name.
- Professional identity.
- Short introduction.
- Available application shortcuts.
- Navigation dock.

The wallpaper should be understated and should not compete with the content.

Use a locally stored optimized wallpaper. Do not depend on an external image service for the primary background.

## 6.2 Identity widget

Place an identity widget in the desktop workspace.

Display:

- Vinay Kumar.
- Backend / Systems Engineering positioning.
- Short professional introduction.
- Selected technology interests.
- Availability status only when the owner has explicitly configured it.

Do not show fake online status or simulated real-time activity.

## 6.3 Top panel

The top panel should contain:

LEFT:
- Custom workspace logo.
- Application launcher button.
- Optional current application title.

CENTER:
- Current local date and time.

RIGHT:
- Theme switch.
- GitHub shortcut.
- Sound-style visual indicator only if it is purely decorative and clearly nonfunctional.
- Settings button.

Behaviour:

- Clicking the workspace logo opens the launcher.
- Clicking the date opens a small calendar popover.
- Clicking the GitHub shortcut opens the owner's GitHub profile in a new tab.
- Clicking Settings opens the settings application.
- Clock must use the visitor's local timezone.
- Avoid fake system telemetry.

Do not request browser permissions for irrelevant system information.

# 7. APPLICATION DOCK

Create a floating bottom-centered dock inspired by KDE/macOS-style application launchers.

Applications:

1. Home
2. About
3. Experience
4. Projects
5. Engineering Lab
6. Open Source
7. Knowledge Base
8. Resume
9. Contact
10. Settings

Dock requirements:

- Custom consistent icons.
- Tooltips on hover.
- Subtle icon enlargement on hover.
- Active application indicator.
- Minimized application indicator.
- Click to open or focus an application.
- Clicking an already-open application should focus its existing window.
- Avoid duplicate windows unless the application explicitly supports multiple instances.
- Dock must remain accessible above other windows.
- Support keyboard focus and activation.

Use icon assets from a consistent icon system. Prefer Lucide or a carefully selected custom SVG set.

Avoid mixing unrelated icon styles.

On mobile, replace the desktop dock with a compact fixed bottom navigation or an application launcher.

# 8. APPLICATION LAUNCHER

Create a searchable launcher accessible through:

- Clicking the top-left launcher.
- Pressing the Super key where supported.
- A clearly documented keyboard shortcut as an alternative.

Launcher appearance:

- Centered floating panel.
- Search input.
- Application list.
- Recent applications.
- Keyboard navigation.

Search should match application names, aliases and descriptions.

Example:

`projects` → Projects application.

`experience` → Experience application.

`github` → Open Source application.

`terminal` → Terminal application.

`resume` → Resume viewer.

`contact` → Contact application.

Interaction:

- Enter opens the highlighted application.
- Escape closes the launcher.
- Arrow keys change the highlighted result.
- Clicking an application opens it.
- No result should show a helpful empty state.

Do not implement a fake operating-system search that pretends to search the visitor's computer.

# 9. WINDOW MANAGER

This is one of the most important components.

Implement a reusable window-management system.

Each application window must support:

- Open.
- Close.
- Minimize.
- Maximize.
- Restore.
- Focus.
- Drag.
- Resize where appropriate.
- Internal scrolling.
- Responsive positioning.

Window header:

LEFT:
- Application icon.
- Application title.

RIGHT:
- Minimize.
- Maximize / Restore.
- Close.

Window behaviour:

1. Clicking anywhere inside a window brings it to the foreground.
2. Focused windows receive a higher z-index.
3. Dragging the header moves the window.
4. Dragging content must not accidentally move the window.
5. Resizing must respect minimum dimensions.
6. Minimized windows remain available from the dock.
7. Clicking a minimized window's dock icon restores it.
8. Maximized windows occupy the available workspace without covering the top panel or dock.
9. Closing a window removes it from the active window stack.
10. Opening an already-open singleton application focuses the existing instance.

Add reasonable default positions and sizes.

Do not allow windows to become permanently inaccessible outside the viewport.

Use a centralized window state manager.

Recommended state:

- windowId
- appId
- title
- position
- dimensions
- zIndex
- isOpen
- isMinimized
- isMaximized
- previousPosition
- previousDimensions

Implement keyboard shortcuts:

- Alt + Tab: cycle between open applications.
- Escape: close the topmost modal or popover.
- Super: open application launcher.
- Ctrl + Shift + P: open command launcher, if it does not conflict with browser or assistive workflows.

Do not hijack browser shortcuts unnecessarily.

Ensure drag and resize interactions work with mouse, touch and keyboard alternatives.

# 10. APPLICATION SPECIFICATIONS

Implement the following applications.

## APP 01 — HOME / OVERVIEW

Purpose: Introduce the owner and guide visitors.

Display:

- Profile introduction.
- Professional headline.
- Brief summary.
- Selected engineering interests.
- Featured projects.
- Quick access to experience and resume.
- GitHub and LinkedIn links.
- Contact shortcut.

Buttons:

**Explore Projects**
- Opens Projects application.

**View Experience**
- Opens Experience application.

**Download Resume**
- Downloads the configured PDF.
- Show a helpful message if the resume file is unavailable.
- Never link to a nonexistent file.

**GitHub**
- Opens the public GitHub profile in a new tab.

Do not fill the home screen with excessive statistics.

## APP 02 — ABOUT ME

Purpose: Explain the person behind the technical work.

Sections:

1. Introduction.
2. Engineering philosophy.
3. Technical interests.
4. Current learning interests.
5. Open-source involvement.
6. Community participation.

Use authentic profile information.

Potential interests include:

- Linux and open-source ecosystems.
- Backend engineering.
- Cloud and infrastructure.
- DevOps and automation.
- AI/ML engineering.
- Distributed systems.
- Cybersecurity.

Use short, meaningful paragraphs.

Avoid generic motivational statements.

## APP 03 — PROFESSIONAL EXPERIENCE

Purpose: Present verified professional history.

Build a chronological timeline.

Potential organizations and roles to investigate:

- Hyderabad City Police – IT Cell.
- Medapati Cloud Technologies.
- Swecha Telangana.
- VISWAM.ai.

Also include relevant leadership and community roles:

- Vice President, Cloud Community Club (C³).
- Student Developers Community (SDC).
- Student Coordinator, Sree GLUG.

Important:

Do not assume that every organization represents conventional employment.

Clearly distinguish:

- Employment.
- Internship.
- Volunteering.
- Leadership.
- Community contributions.

Each experience entry should support:

- Organization.
- Role.
- Start and end date.
- Type of engagement.
- Description.
- Responsibilities.
- Technologies.
- Verifiable achievements.
- Relevant links.

Clicking an entry should expand its detailed description.

Do not fabricate dates, responsibilities or metrics.

If information is missing, mark it for owner review.

## APP 04 — PROJECT LABORATORY

This is a flagship application.

It must demonstrate real engineering work, not merely display a grid of project names.

### 4.1 Automatic GitHub discovery

GitHub username:

`VinayKumarVangala`

Discover public repositories using the GitHub REST API.

Use the public API during a build-time content-generation process wherever possible.

Do not make the entire portfolio dependent on browser-time API calls.

Suggested data discovery workflow:

1. Fetch the public user profile.
2. Fetch the public repositories.
3. Exclude forks by default unless they contain meaningful original work.
4. Identify repository names, descriptions, URLs, languages, stars, topics and last-updated timestamps.
5. Identify the default branch.
6. Retrieve README content.
7. Extract useful project information.
8. Generate structured project metadata.
9. Validate and normalize the generated information.
10. Produce static JSON files for the portfolio.

Support README filename variations:

- README.md
- README.MD
- README
- README.markdown
- README.rst
- README.txt

Prefer Markdown READMEs.

Use GitHub API endpoints or the repository's raw README URL where appropriate.

Handle repositories without a README gracefully.

### 4.2 README extraction

For each repository, extract only information supported by its README or other explicitly inspected repository files.

Potential fields:

- Project name.
- Short description.
- Problem statement.
- Objectives.
- Features.
- Architecture.
- Technologies.
- Installation instructions.
- Deployment instructions.
- Screenshots.
- Demo URL.
- Documentation URL.
- License.
- Development status.
- Contribution links.

If the README contains architecture diagrams, screenshots or referenced assets, inspect them and associate them with the correct project.

Do not assume that every image URL is safe or available.

### 4.3 Repository inspection

Where useful, inspect:

- README.
- Package manifests.
- Requirements files.
- Dockerfiles.
- Docker Compose files.
- GitHub Actions workflows.
- Infrastructure configuration.
- Source folder structure.
- License files.
- Releases.

Do not recursively download or analyze every file in every repository.

Use targeted inspection.

Never execute downloaded repository scripts as part of portfolio data discovery.

### 4.4 Project classification

Automatically suggest categories:

- Backend.
- Cloud.
- DevOps.
- AI/ML.
- MLOps.
- Cybersecurity.
- Networking.
- Distributed Systems.
- Developer Tools.
- Open Source.
- Web Applications.

Allow manual overrides.

Do not rely solely on repository names for classification.

### 4.5 Project curation

Do not display every discovered repository as an equally important portfolio project.

Create a featured project list with owner-controlled configuration.

Suggested configuration:

`src/data/featured-projects.ts`

Fields:

- Repository identifier.
- Featured status.
- Display order.
- Custom title.
- Custom description.
- Category.
- Optional custom cover image.
- Optional additional notes.

Automatically discovered projects can populate a separate All Projects section.

Allow the owner to hide irrelevant, archived, forked, experimental or unfinished repositories.

Never automatically present a repository as production-ready.

### 4.6 Project Laboratory UI

Use a polished application interface with:

TOP:
- Project Laboratory title.
- Total discovered repositories, clearly identified as a fetched count.
- Search field.
- Category filters.
- Featured / All toggle.

PROJECT GRID:
- Project name.
- Short description.
- Main technologies.
- Category.
- Repository status where verifiable.
- GitHub repository link.
- Optional preview image.

Each project card must be clickable.

On clicking, open a detailed project view inside the application.

### 4.7 Project detail screen

Use the following structure:

1. Project title.
2. Overview.
3. Problem statement.
4. Goals.
5. Features.
6. Architecture diagram.
7. Technology stack.
8. Implementation details.
9. Engineering decisions.
10. Deployment.
11. Screenshots or demonstrations.
12. Testing and limitations.
13. Lessons learned.
14. Future improvements.
15. Source repository.

Only show sections for which source material exists.

If architecture or testing information is absent, do not invent it.

Show a small source attribution such as:

`Project information sourced from the public repository README and selected repository files.`

Provide a GitHub button that opens the exact repository.

Provide an optional README button that opens the original README.

### 4.8 Refresh mechanism

The project data-generation script should support:

`npm run sync:github`

It should:

- Fetch repository metadata.
- Retrieve relevant README files.
- Update generated project JSON.
- Preserve owner-authored overrides.
- Report API errors.
- Produce a clear synchronization summary.

Never overwrite curated descriptions with machine-generated text without review.

Support an optional GitHub Actions workflow to refresh project metadata periodically, with manual execution available.

If GitHub API rate limits are encountered, use cached data and explain the issue.

Do not embed a GitHub personal access token or other private credentials in the frontend.

## APP 05 — ENGINEERING LAB

Purpose: Demonstrate technical understanding.

Create an interactive knowledge and engineering map.

Potential categories:

- Backend Engineering.
- Systems Engineering.
- Networking.
- Cloud.
- DevOps.
- Infrastructure.
- Cybersecurity.
- AI/ML.
- MLOps.
- Distributed Systems.

Use a node-based graph.

Selecting a category should show:

- Concept.
- Related concepts.
- Technologies.
- Relevant projects.
- Learning notes.
- Documentation links.

Example relationships:

Backend → API Design → REST → FastAPI.

Cloud → Infrastructure → AWS → IAM.

DevOps → CI/CD → GitHub Actions → Deployment.

AI/ML → Model Fine-tuning → Evaluation → MLOps.

Use React Flow or a comparable library only if the graph remains readable and performant.

Provide a list-based alternative for keyboard and mobile users.

Do not create misleading proficiency scores.

## APP 06 — OPEN SOURCE

Purpose: Demonstrate actual contributions and community participation.

Sections:

- GitHub profile.
- Public repositories.
- Contribution activity.
- Selected pull requests.
- Issues and discussions.
- Community involvement.
- Open-source projects.

Fetch public GitHub information when practical.

Display contribution counts only when the data source provides them.

Do not invent merged PR counts or contribution statistics.

Differentiate:

- Repository ownership.
- Forks.
- Pull requests.
- Accepted contributions.
- Open issues.
- Community participation.

Provide direct links to relevant repositories and contributions.

If an API endpoint requires authentication or is rate-limited, use available public data and show a graceful fallback.

## APP 07 — KNOWLEDGE BASE

Purpose: Publish technical notes and learning resources.

Use Markdown-based content.

Suggested sections:

- Linux.
- Networking.
- System Design.
- Backend Engineering.
- DevOps.
- AWS and Cloud.
- Cybersecurity.
- Distributed Systems.
- AI/ML.
- MLOps.

Requirements:

- Category navigation.
- Search.
- Article list.
- Reading view.
- Table of contents for long articles.
- Code syntax highlighting.
- Copy-code button.
- Reading time estimate.
- Publication date.
- Related articles.

Store articles locally in the repository.

Do not require a database.

Use a maintainable Markdown or MDX content pipeline.

## APP 08 — TERMINAL

Purpose: Provide a small interactive developer-oriented experience.

Use xterm.js only if its additional functionality justifies the dependency.

This is a simulated portfolio command interpreter, NOT an actual shell.

Supported commands:

`help`
`whoami`
`about`
`skills`
`experience`
`projects`
`github`
`resume`
`contact`
`clear`
`date`
`neofetch`

Behaviour:

- Show a welcome message.
- Support command history.
- Support Up/Down navigation.
- Support command suggestions.
- Support Tab autocomplete if practical.
- Support Ctrl+L to clear the display.
- Show meaningful error messages for unknown commands.
- Allow commands to open the corresponding portfolio applications.
- Never execute arbitrary JavaScript, shell commands or system commands.
- Never expose environment variables, tokens or internal configuration.

Keep the terminal as a separate optional application.

Do not turn every page into a terminal.

## APP 09 — RESUME

Purpose: Make professional information immediately accessible.

Display:

- Resume preview if practical.
- Download PDF.
- Open PDF in a new tab.
- Contact links.

Store the PDF under a predictable public assets path.

If no resume is found, provide a clear placeholder requiring owner input.

Do not generate a fictional resume.

## APP 10 — CONTACT

Purpose: Make contacting the owner convenient.

Display:

- Email.
- LinkedIn.
- GitHub.
- Other explicitly configured professional links.

Provide:

**Copy Email**
- Copies the configured email address.
- Shows success feedback.
- Provides a fallback if clipboard access is unavailable.

**Send Email**
- Opens the user's default email client through a `mailto:` link.

**LinkedIn**
- Opens the configured profile.

**GitHub**
- Opens the configured GitHub profile.

Do not create a fake contact form that silently loses submissions.

A functional contact form requires an external service or backend. For the initial static version, use direct email links.

## APP 11 — SETTINGS

Settings should persist appropriate user preferences locally.

Include:

- Theme.
- Wallpaper.
- Reduced motion.
- Sound effects toggle, disabled by default.
- Dock visibility.
- Animation intensity.
- Desktop density.
- Reset preferences.

Use localStorage for non-sensitive preferences only.

Provide a Reset to Defaults action with confirmation.

Never store passwords, tokens or personal secrets.

# 11. THEME SYSTEM

Implement at least four themes:

1. Obsidian — default dark theme.
2. Mist — light theme.
3. Neon — restrained cyberpunk theme.
4. Classic — KDE-inspired classic desktop.

Each theme must have:

- Background.
- Surface.
- Text.
- Accent.
- Border.
- Shadow.
- Wallpaper configuration.

Theme switching should update the interface without refreshing the page.

Persist the selected theme locally.

Do not let themes break text contrast or application layout.

# 12. RESPONSIVE DESIGN

Do not simply scale the desktop down to mobile dimensions.

## Desktop: 1024px and above

- Full desktop.
- Floating dock.
- Window management.
- Multiple simultaneous applications.
- Draggable windows.

## Tablet: 768px–1023px

- Reduced desktop density.
- Fewer simultaneous windows.
- Larger controls.
- Simplified dock.

## Mobile: below 768px

- Dedicated mobile interface.
- Compact top bar.
- Identity introduction.
- Application grid or bottom navigation.
- Full-screen application views.
- Simplified navigation.
- No mandatory window dragging.
- No horizontal page overflow.

Every application must remain accessible.

The mobile version must not feel like a broken desktop emulator.

# 13. TECHNICAL STACK

Preferred stack:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Zustand.
- Lucide React.

Evaluate and selectively use:

**Animation**
- React Bits.
- GSAP.
- Motion.

**Window management**
- react-rnd.
- dnd-kit.

**Terminal**
- xterm.js.

**3D and graphics**
- React Three Fiber.
- OGL.
- Theatre.js.

**Data visualization**
- D3.js.
- React Flow.

**Additional UI**
- cmdk.
- React Aria.

Do not install all libraries by default.

Before adding a dependency:

1. Identify the required functionality.
2. Check its maintenance status.
3. Review bundle size.
4. Check compatibility with the selected React version.
5. Review accessibility.
6. Assess performance.
7. Check its license.
8. Decide whether a native implementation is simpler.

Use native CSS and browser APIs when appropriate.

Do not create custom implementations of complex interactions unnecessarily.

# 14. GITHUB PAGES COMPATIBILITY

This project MUST work as a static site.

GitHub Pages does not execute a custom backend.

Therefore:

- No server-side API routes.
- No Node.js runtime requirements after deployment.
- No PHP or Python backend.
- No private server environment variables.
- No database dependency.
- No frontend secrets.
- No authentication that relies on client-side passwords.
- No direct filesystem access.
- No assumptions about server-side form processing.

Use static JSON, Markdown and assets.

Use build-time scripts for external data collection.

## Vite configuration

Make the deployment base configurable.

For a user site:

`https://VinayKumarVangala.github.io/`

Use `/`.

For a project site:

`https://VinayKumarVangala.github.io/repository-name/`

Use the corresponding repository base path.

Do not hardcode root-relative asset URLs throughout the application.

Use Vite's base-aware asset handling.

## Routing

Prefer hash-based routing or another GitHub Pages-compatible strategy that does not depend on server rewrite rules.

Direct navigation, refresh and application deep links must not produce unexpected 404 errors.

## GitHub Actions

Create:

`.github/workflows/deploy.yml`

The workflow must:

1. Trigger on pushes to the deployment branch.
2. Support manual deployment.
3. Install dependencies using the lockfile.
4. Run linting.
5. Run type checks.
6. Run tests.
7. Build the project.
8. Upload the generated static artifact.
9. Deploy to GitHub Pages.

Use the official GitHub Pages deployment actions.

Use least-privilege permissions.

Use supported, pinned action versions according to the repository's dependency update policy.

Do not deploy if build or required validation steps fail.

Create a separate optional workflow for GitHub project-data synchronization.

Do not mix deployment credentials into application source code.

# 15. DATA MANAGEMENT

Keep content separate from UI implementation.

Suggested data structure:

`src/data/profile.ts`
`src/data/experience.ts`
`src/data/skills.ts`
`src/data/social-links.ts`
`src/data/featured-projects.ts`
`src/data/themes.ts`

Generated content:

`src/generated/github-profile.json`
`src/generated/repositories.json`
`src/generated/project-details.json`

Documentation:

`content/knowledge/`

Static assets:

`public/assets/`

Keep generated GitHub content distinguishable from manually curated content.

For every profile field, track whether it is:

- Verified.
- Derived from a source.
- Manually configured.
- Awaiting owner confirmation.

Do not fabricate missing information.

# 16. ADMINISTRATION AND SECURITY

The first release does not need an exposed admin dashboard.

The portfolio should be maintained through:

- TypeScript configuration files.
- Markdown content.
- Featured-project configuration.
- GitHub repository metadata.
- Git commits and pull requests.

A future admin interface may be developed separately with a real backend and authentication.

Never put a password, TOTP secret or private API token into client-side code.

Do not claim that GitHub Pages provides server-side authentication.

# 17. USER EXPERIENCE REQUIREMENTS

The experience must be exploratory but convenient.

Apply these rules:

- Important content should never require more than two interactions to reach.
- Every application must have an obvious close action.
- Use consistent window headers.
- Avoid unnecessary animations.
- Use tooltips where icons might be ambiguous.
- Provide loading, empty, error and success states.
- Avoid fake loading animations.
- Preserve visitor context when switching applications.
- Do not unexpectedly reset scroll positions.
- Make external navigation obvious.
- Avoid opening unnecessary popups.
- Provide a conventional navigation alternative.
- Avoid modal stacking.
- Use clear confirmation before destructive actions.

Add a small optional first-visit hint explaining the dock and launcher.

Allow users to dismiss it permanently.

Do not force a tutorial.

# 18. ACCESSIBILITY

Target WCAG 2.2 AA where applicable.

Implement:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible icon labels.
- Appropriate ARIA roles.
- Focus management for dialogs and windows.
- Reduced-motion support.
- Sufficient contrast.
- Screen-reader-friendly application names.
- Keyboard-accessible project filters.
- Accessible alternatives to drag-and-drop.

The desktop experience must remain usable without a mouse.

# 19. PERFORMANCE

Target a fast initial load.

Requirements:

- Lazy-load heavy applications.
- Split large dependencies.
- Optimize images.
- Avoid excessive DOM elements.
- Avoid unnecessary animations.
- Keep the initial bundle small.
- Load 3D assets only when required.
- Avoid unnecessary API calls.
- Cache public GitHub information.
- Provide local fallback data.
- Avoid layout shifts.
- Use sensible font loading strategies.

Measure performance with Lighthouse.

Target, where practical:

- Performance: 90+.
- Accessibility: 95+.
- Best Practices: 95+.
- SEO: 90+.

Treat these as optimization goals, not reasons to remove essential functionality.

# 20. TESTING

Use appropriate testing tools.

Recommended:

- Vitest.
- React Testing Library.
- Playwright.
- ESLint.
- TypeScript strict checks.

Test:

## Desktop

- Launcher opens.
- Search works.
- Applications open.
- Window focus works.
- Dragging works.
- Minimize and restore work.
- Maximize and restore work.
- Close works.
- Dock state is accurate.
- Keyboard shortcuts work.

## Project Laboratory

- Repository discovery works.
- README parsing works.
- Missing README is handled.
- Fork filtering works.
- Featured projects appear correctly.
- Search works.
- Category filters work.
- Project detail links are correct.
- Broken images have fallbacks.
- GitHub rate limiting is handled.

## Content

- No undefined profile fields.
- No broken resume link.
- No invented metrics.
- No missing external URLs.
- No misleading experience labels.

## Mobile

- No horizontal overflow.
- Navigation works.
- Applications are accessible.
- Buttons are touch-friendly.
- Content remains readable.

## Deployment

- Correct base path.
- Static assets load.
- Refresh works on supported routes.
- No missing files.
- GitHub Actions completes successfully.

# 21. PROJECT STRUCTURE

Use a modular structure similar to:

`src/`
- `app/`
  - `App.tsx`
  - `router.tsx`
  - `providers/`
- `components/`
  - `desktop/`
  - `dock/`
  - `launcher/`
  - `windows/`
  - `shared/`
- `applications/`
  - `home/`
  - `about/`
  - `experience/`
  - `projects/`
  - `engineering-lab/`
  - `open-source/`
  - `knowledge-base/`
  - `terminal/`
  - `resume/`
  - `contact/`
  - `settings/`
- `hooks/`
- `stores/`
- `data/`
- `generated/`
- `services/`
- `utils/`
- `styles/`
- `types/`

`content/`
- `knowledge/`

`scripts/`
- `sync-github.ts`
- `generate-project-data.ts`
- `validate-content.ts`

`public/`
- `assets/`
- `resume/`

`docs/`

`.github/workflows/`

Adapt this structure to the existing repository when necessary.

# 22. IMPLEMENTATION ROADMAP

Do not implement everything in one pass.

## Phase 0 — Discovery and planning

- Inspect repository.
- Inspect available profile data.
- Inspect public GitHub repositories.
- Produce the documentation.
- Establish requirements and dependencies.

Acceptance: Approved architecture and complete implementation plan.

## Phase 1 — Visual foundation

- Design tokens.
- Typography.
- Icons.
- Wallpaper.
- Desktop background.
- Top panel.
- Dock.

Acceptance: Visually coherent responsive desktop shell.

## Phase 2 — Window management

- Application registry.
- Window state.
- Focus.
- Drag.
- Resize.
- Minimize.
- Maximize.
- Restore.
- Keyboard controls.

Acceptance: Stable and predictable window interactions.

## Phase 3 — Professional content

- Home.
- About.
- Experience.
- Resume.
- Contact.

Acceptance: Authentic and navigable professional profile.

## Phase 4 — Project Laboratory

- GitHub discovery.
- README extraction.
- Metadata generation.
- Project curation.
- Search.
- Filtering.
- Project detail windows.

Acceptance: Real repository information displayed correctly without fabricated claims.

## Phase 5 — Engineering applications

- Engineering Lab.
- Open Source.
- Knowledge Base.
- Terminal.

Acceptance: Useful and working technical exploration features.

## Phase 6 — Customization

- Themes.
- Wallpaper options.
- Preferences.
- Dock configuration.
- Reduced motion.

Acceptance: Persistent preferences and stable layout.

## Phase 7 — Optimization and release

- Responsive validation.
- Accessibility.
- SEO.
- Lighthouse.
- Automated tests.
- GitHub Actions.
- GitHub Pages deployment.

Acceptance: Production-ready static deployment.

# 23. DEVELOPMENT RULES FOR THE AI IDE

These rules are mandatory.

1. Inspect before modifying.
2. Document before major implementation.
3. Implement incrementally.
4. Never replace existing functionality without justification.
5. Never fabricate profile information.
6. Never fabricate project achievements.
7. Never invent API responses.
8. Never hardcode secrets.
9. Never implement fake security.
10. Never create nonfunctional buttons.
11. Never leave unexplained placeholder screens.
12. Never use a dependency without a clear purpose.
13. Keep components small and reusable.
14. Use strict TypeScript.
15. Keep business logic separate from presentation.
16. Handle all loading and error states.
17. Test each major feature before moving forward.
18. Keep documentation synchronized.
19. Maintain a changelog or implementation progress log.
20. Do not claim a feature is complete until it has been tested.

After each phase, provide:

- Files created.
- Files modified.
- Features implemented.
- Dependencies introduced.
- Tests executed.
- Test results.
- Known limitations.
- Outstanding owner decisions.
- Next phase.

If important information is unavailable, ask for it or mark it as a pending configuration item. Do not silently invent it.

# 24. FINAL DEFINITION OF DONE

The project is complete when:

- The desktop is visually polished.
- All application icons work.
- The dock works.
- The launcher works.
- The window manager is stable.
- All professional information is authentic.
- GitHub repositories are discovered and curated.
- README-derived project details are accurate.
- Project detail views work.
- Terminal commands work safely.
- Themes work.
- Mobile navigation works.
- Resume and contact links work.
- Accessibility checks pass.
- Performance is optimized.
- Tests pass.
- GitHub Actions builds and deploys successfully.
- GitHub Pages serves the application correctly.
- No secret or server-only functionality is exposed in the frontend.
- Documentation is complete.

The finished product should feel like a carefully engineered personal computing environment that happens to be a portfolio.

It should be memorable to explore, straightforward to navigate and credible to evaluate professionally.

**Begin with Phase 0. Do not immediately generate the entire application.**