# OWNER_TODO.md

Facts and files only the owner can supply. The site shows nothing (or a placeholder) until each is filled in. Each item names the file that holds the `TODO(owner):` marker.

## Files to drop in (no code change needed)

- [ ] Profile photo: `public/media/profile.jpg`. About and the landing show a monogram until it exists.
- [ ] Organisation logos in `public/media/orgs/<slug>.{svg,webp,png,jpg}`. All work, community and education logos are present. Missing (certificate issuers only): `aws`, `oracle`, `google-cloud`, `google`, `tryhackme`, `ibm`, `geeksforgeeks`, `coursera`, `udemy`, `letsupgrade`. Run `npm run dev` or `npm run build` after adding files.
- [ ] Project screenshots (optional): `public/media/projects/<project-id>.webp` replaces the generated cover.

## Admin page

- [ ] Create a fine-grained token at https://github.com/settings/personal-access-tokens/new: repository access "Only select repositories" > this repository, permission "Contents: Read and write", an expiry you are comfortable with. Paste it at `<site>/admin/`. Revoke it on GitHub if a device is lost.
- [ ] The admin commits to branch `v2`, which the deploy workflow publishes. If you change the deploy branch, change `DEFAULT_TARGET` in `src/admin/github.ts`.
- [ ] Confirm the issuer and group chosen for the three new certificates (ADK, Multimodal RAG, AWS Academy Data Engineering), in /admin > Certifications.

## Facts

- [ ] The resume PDF (`public/resume/Vinay-Kumar-Vangala-Resume.pdf`) contains your phone number. The site never shows it in its own UI (the mobile preview image has it removed), but the embedded and downloadable PDF does. Replace the PDF with a version without the number if you want it off the site entirely, then regenerate the preview.
- [ ] Education start years for the B.Tech, Diploma and ICSE (`src/content/education.json`, or /admin > Education). The Experience chart shows completion milestones until then.
- [ ] Start and end months for the C³, SDC and SARC roles (`src/content/community.json`, or /admin > Community roles).
- [ ] Hugging Face Space URLs for Corpus Collection Engine and Gatekeeper (/admin > Projects > Live demo URL).
- [ ] Confirm the engagement type labels in /admin > Experience: VISWAM.ai as Employment, SV Global Services as Training, Swecha Telangana as Community.

## Copy

- [ ] Pick the landing intro (option A or B in `docs/COPY_PROPOSALS.md`). Option B is live meanwhile.
- [ ] A short first-person bio paragraph for About.
- [ ] One supporting line for Contact (placeholder: "I read every message.").
- [ ] Confirm or remove the "Engineering philosophy" and "Current learning" text in About; the plan removes them unless you wrote them.
