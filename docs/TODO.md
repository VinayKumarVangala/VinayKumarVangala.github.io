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
- [ ] 9. Open Source
- [ ] 10. Contact, Resume, Settings
- [ ] 11. DSA Lab
- [ ] 12. Stack
- [ ] 13. Blog
- [ ] 14. About
- [ ] 15. Routing, mobile, accessibility, performance
- [ ] 16. Extras

## Known gaps

- The landing Activity widget stays hidden until the sync writes `src/generated/contributions.json` (task 9). Schema: `{ weeks: [{ days: [{ date, count, level 0-4 }] }] }`.
- The wallpaper scrim is stronger than the plan's 0.72 to 0 gradient (0.9 to 0.8 across the intro, clear by 75%, flat 0.8 under 1100px): the plan values left the intro unreadable over this wallpaper. `--scrim-strength` is ready for the Settings slider.

- `src/data/profile.ts`, `src/data/experience.ts` and `src/data/featured-projects.ts` still feed the old screens. Each screen moves to the typed files (`work.ts`, `projects.ts`, ...) when it is rebuilt; delete the old files after the last consumer goes.
- `eslint.config.js` allows `any` in `scripts/sync-github.ts` and `scripts/generate-project-data.ts`. Remove that override when the sync is rebuilt (task 9).
- Projects match synced repositories by name (case and punctuation ignored). If a repo name differs from the project name, add an explicit mapping in `src/applications/projects/projectModel.ts`.
- `public/media/wallpaper-{obsidian,mist,neon,classic}.webp` are unused solid-colour placeholders; delete them.
- Root `media/wallpaper.jpg` is the 10 MB original; the site serves the re-encoded `public/media/wallpaper.jpg`.
