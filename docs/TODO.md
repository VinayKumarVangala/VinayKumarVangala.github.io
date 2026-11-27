# TODO.md

Task sequence from `docs/PROMPTS.md`. Tick only when verified with screenshots and tests.

- [x] 1. Foundations: desktop (wallpaper and scrim, Obsidian default via `data-theme`, window geometry and clamping)
- [x] 2. Foundations: type, skins, controls
- [x] 3. Registry and dock (11 apps; DSA Lab, Stack and Blog disabled)
- [x] 4. Data layer (typed resume data, count tests, `OrgLogo`, resume and logos moved under `public/`)
- [ ] 5. Landing screen
- [ ] 6. Experience
- [ ] 7. Terminal
- [ ] 8. Projects
- [ ] 9. Open Source
- [ ] 10. Contact, Resume, Settings
- [ ] 11. DSA Lab
- [ ] 12. Stack
- [ ] 13. Blog
- [ ] 14. About
- [ ] 15. Routing, mobile, accessibility, performance
- [ ] 16. Extras

## Known gaps

- `src/data/profile.ts`, `src/data/experience.ts` and `src/data/featured-projects.ts` still feed the old screens. Each screen moves to the typed files (`work.ts`, `projects.ts`, ...) when it is rebuilt; delete the old files after the last consumer goes.
- `eslint.config.js` allows `any` in `scripts/sync-github.ts`, `scripts/generate-project-data.ts` and `src/applications/projects/**`. Remove that override when Projects and Open Source are rebuilt.
- `public/media/wallpaper-{obsidian,mist,neon,classic}.webp` are unused solid-colour placeholders; delete them.
- Root `media/wallpaper.jpg` is the 10 MB original; the site serves the re-encoded `public/media/wallpaper.jpg`.
