# TODO.md

Task sequence from `docs/PROMPTS.md`. Tick only when verified with screenshots and tests.

- [x] 1. Foundations: desktop (wallpaper and scrim, Obsidian default via `data-theme`, window geometry and clamping)
- [x] 2. Foundations: type, skins, controls
- [x] 3. Registry and dock (11 apps; DSA Lab, Stack and Blog disabled)
- [x] 4. Data layer (typed resume data, count tests, `OrgLogo`, resume and logos moved under `public/`)
- [x] 5. Landing screen (widget dragging and saved positions deferred to task 16, as PROMPTS.md lists it there)
- [x] 6. Experience (chart, compact strip, scroll-drawn timeline; spine uses a scroll listener instead of `motion` to avoid the dependency)
- [x] 7. Terminal
- [x] 8. Projects (README tab appears once the sync writes sanitized `readmeHtml` per repo; task 9)
- [x] 9. Open Source (sync verified against the live API on 27 Nov 2026, with a token)
- [x] 10. Contact, Resume, Settings (tiling mode and widget reset wait for task 16; density setting dropped because nothing used it)
- [x] 11. DSA Lab (practice log empty until a handle is added)
- [x] 12. Stack
- [x] 13. Blog (zero posts shipped; write in content/blog/, see _template.md)
- [x] 14. About (photo slot and bio wait for the owner)
- [x] 15. Routing, mobile, accessibility, performance (axe clean on landing, launcher and three windows; contrast unit-tested for all four themes; Lighthouse not run, see below)
- [ ] 16. Extras

## Known gaps

- Lighthouse has not been run (the session could not install it). Run `npx lighthouse http://localhost:4173 --view` after `npm run build && npm run preview`. Local measurements: first paint 0.3 s, no layout shift, 792 KB on desktop and 387 KB on phones (mostly the wallpaper).
- Budgets on the last build: initial JS 84 KB gzipped (budget 200); largest app chunk Projects 20 KB plus a shared 36 KB logo chunk (budget 60 each).

- The landing Activity widget, heatmap and commit rhythm need `GITHUB_TOKEN` (GraphQL). CI has it; a local `npm run sync:github` without a token skips them.
- The wallpaper scrim is stronger than the plan's 0.72 to 0 gradient (0.9 to 0.8 across the intro, clear by 75%, flat 0.8 under 1100px): the plan values left the intro unreadable over this wallpaper. `--scrim-strength` is ready for the Settings slider.

- Projects match synced repositories by name (case and punctuation ignored). If a repo name differs from the project name, add an explicit mapping in `src/applications/projects/projectModel.ts`.
- `public/media/wallpaper-{obsidian,mist,neon,classic}.webp` are unused solid-colour placeholders; delete them.
- Root `media/wallpaper.jpg` is the 10 MB original; the site serves the re-encoded `public/media/wallpaper.jpg`.
- /admin (`admin/index.html`, `src/admin/`) is a second Vite entry: 11 KB gzipped, plus the 112 KB Markdown preview chunk loaded only when a post is previewed. It ships `unified`/`rehype` to the admin page only, never to the site. It commits through the GitHub contents API; every save is one commit, and CI validation rejects content the schema refuses.
- The admin has no image upload for blog posts yet; add images under `public/media/blog/` by commit and reference them in Markdown.
