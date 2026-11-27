# Product Requirements Document (PRD) — VK's Workspace

**Product:** VK's Workspace  
**Browser title:** `Vinay Kumar | Engineering Workspace`  
**Owner:** Vinay Kumar Vangala  
**GitHub:** `VinayKumarVangala`  
**Hosting:** GitHub Pages (static site)  
**Status:** Phase 0 — Draft (pending owner review)  
**Last updated:** 2026-11-26

## 1. Overview

VK's Workspace is an interactive, Linux desktop-inspired personal portfolio. Visitors explore the owner's engineering experience, projects, technical interests, open-source contributions, and contact information through an elegant desktop environment (KDE Plasma / Hyprland / Wayland aesthetic).

The experience must be:

- Visually distinctive without sacrificing usability.
- Interactive without becoming unnecessarily complicated.
- Professional enough for recruiters and engineering managers.
- Technically interesting enough for experienced developers.
- Responsive across desktop, tablet, and mobile.
- Compatible with GitHub Pages static hosting.
- Maintainable through modular architecture.
- Based on authentic professional and project information only.
- Accessible, performant, and reliable.

No feature is introduced merely because it looks impressive. Every feature has a defined purpose, interaction model, fallback behaviour, and measurable acceptance criteria.

## 2. Product Identity

**Professional positioning:** Backend Engineering · Systems · Cloud · DevOps · AI/ML · Open Source

**Introduction:** `Building systems, exploring infrastructure, and contributing to open technology.`

The owner must not be positioned as an expert in every listed field. Technologies and interests are represented according to verifiable experience, actual project work, and demonstrated proficiency.

## 3. Source of Truth (Profile Data)

All profile content is sourced from `Vangala Vinay Kumar.docx` (owner's resume). Every field carries a verification status: Verified, Derived, Manually Configured, or Awaiting Owner Confirmation.

| Field | Value | Source | Status |
|---|---|---|---|
| Name | Vangala Vinay Kumar | docx | Verified |
| Email | vinaykumarvangala05@gmail.com | docx | Verified |
| LinkedIn | linkedin.com/in/vinay-kumar-vangala | docx | Verified |
| GitHub | github.com/VinayKumarVangala | docx | Verified |
| Portfolio | vinaykumarvangala.github.io | docx | Verified |
| Mobile | Not recorded here; never published | docx | Withheld |
| Education — B.Tech AI & ML | May 2028, Sreenidhi Institute of Science and Technology, Hyderabad | docx | Verified |
| Education — Diploma Cloud & Big Data | April 2025, Government Institute of Electronics, Secunderabad | docx | Verified |
| Education — High School ICSE | May 2022, St. Patrick's High School, Secunderabad | docx | Verified |
| VP, Cloud Community Club (C³) | — | AGENTS.md | Awaiting owner confirmation |
| Student Developers Community (SDC) | — | AGENTS.md | Awaiting owner confirmation |
| Student Coordinator, Sree GLUG | — | AGENTS.md | Awaiting owner confirmation |

Work experience entries (each with type: Employment / Internship / Volunteering / Leadership / Community) are drawn from the docx and listed in `docs/DATA_SOURCES.md`. No dates, responsibilities, or metrics are fabricated.

## 4. Applications (per AGENTS.md §10)

1. Home / Overview
2. About Me
3. Professional Experience
4. Project Laboratory (GitHub discovery + README extraction)
5. Engineering Lab
6. Open Source
7. Knowledge Base
8. Resume
9. Contact
10. Terminal
11. Settings

## 5. Non-Goals (Explicitly Out of Scope)

- No boot animation forcing a wait (desktop displays directly; optional skippable transition only).
- No fake online status, simulated real-time activity, or fake system telemetry.
- No fake contact form that silently loses submissions (static mailto: links only).
- No server-side API routes, backend, database, or frontend secrets.
- No browser permissions for irrelevant system information.
- No fictional resume or invented project achievements.
- No misleading proficiency scores.

## 6. Success Metrics (Definition of Done)

- Desktop visually polished; all app icons, dock, launcher, and window manager work.
- All professional information authentic; GitHub repositories discovered and curated.
- README-derived project details accurate; project detail views work.
- Terminal commands work safely; themes work; mobile navigation works.
- Resume and contact links work; accessibility checks pass (WCAG 2.2 AA target).
- Performance targets: Lighthouse Performance 90+, Accessibility 95+, Best Practices 95+, SEO 90+.
- Tests pass; GitHub Actions builds and deploys; GitHub Pages serves correctly.
- Documentation complete; no secrets or server-only functionality in frontend.
