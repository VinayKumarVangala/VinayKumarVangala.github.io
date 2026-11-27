# OWNER_TODO.md

Facts and files only the owner can supply. The site shows nothing (or a placeholder) until each is filled in. Each item names the file that holds the `TODO(owner):` marker.

## Files to drop in (no code change needed)

- [ ] Profile photo: `public/media/profile.jpg`. About and the landing show a monogram until it exists.
- [ ] Organisation logos in `public/media/orgs/<slug>.{svg,webp,png,jpg}`. Present: `c3`, `sdc`, `sarc`, `hcp-it-cell`, `swecha`, `viswam-ai`, `sv-global`. Missing: `medapati`, `snist`, `gie`, `st-patricks`, `aws`, `oracle`, `google-cloud`, `google`, `tryhackme`, `ibm`, `geeksforgeeks`, `coursera`, `udemy`, `letsupgrade`. Run `npm run dev` or `npm run build` after adding files.
- [ ] `media/VK Logo.png` is not used yet. Say where it belongs (favicon, About photo placeholder, or neither).
- [ ] Project screenshots (optional): `public/media/projects/<project-id>.webp` replaces the generated cover.

## Facts

- [ ] The resume PDF (`public/resume/Vinay-Kumar-Vangala-Resume.pdf`) contains your phone number. The site never shows it in its own UI (the mobile preview image has it removed), but the embedded and downloadable PDF does. Replace the PDF with a version without the number if you want it off the site entirely, then regenerate the preview.
- [ ] Education start years for the B.Tech, Diploma and ICSE (`src/data/education.ts`). The Experience chart shows completion milestones until then.
- [ ] Start and end months for the C³, SDC and SARC roles (`src/data/community.ts`).
- [ ] Hugging Face Space URLs for Corpus Collection Engine and Gatekeeper (`src/data/projects.ts`, `demoUrl`).
- [ ] Certification verification URLs (`src/data/certifications.ts`, `url`). "Verify" links appear only for entries that have one.
- [ ] Confirm the engagement type labels in `src/data/work.ts`: VISWAM.ai as Employment, SV Global Services as Training, Swecha Telangana as Community.
- [ ] LeetCode, GeeksforGeeks or Codeforces handle for the DSA Lab practice log (optional).

## Copy

- [ ] Pick the landing intro (option A or B in `docs/COPY_PROPOSALS.md`). Option B is live meanwhile.
- [ ] A short first-person bio paragraph for About.
- [ ] One supporting line for Contact (placeholder: "I read every message.").
- [ ] Confirm or remove the "Engineering philosophy" and "Current learning" text in About; the plan removes them unless you wrote them.
