# Content Review: items for the owner (2026-11-24)

The Phase 3 pages display owner-entered content from Firestore as written. The only change is presentational: underscores in SNAKE_CASE text are shown as spaces. These items can only be fixed by the owner, through the admin, the résumé file or a decision. Nothing below has been changed in the data.

## Typos in live content (siteConfig)

| Section | Current text | Probably meant |
|---|---|---|
| skills.backend | `Expres.js` | Express.js |
| skills.backend | `FLask` | Flask |
| skills.backend | `RESTFul APIs` | RESTful APIs |
| skills.data | `MYSQL` | MySQL |
| achievements | `HACKATHON_TEAM_LEAD @ MUTLIPLE_EVENTS` | …MULTIPLE… |

## Facts that need confirmation

1. **Contact email.** The email address configured on the site differs by two digits from the address on the owner's current résumé (kept outside this repository). Confirm which one is correct. The contact page shows it prominently.
2. **Résumé PDF.** `public/resume.pdf` was last changed on 2026-04-24, before the owner's current role. Replace it (decision D-11).
3. **Experience.** Only one entry exists ("Trainee", Jun–Aug 2025). The current résumé describes that internship as "Intern" and lists a current full-time role. What may be shown publicly is decision D-4.
4. **Education.** Shown as "BCA 2023-PRESENT". The résumé says 2023–2026; confirm whether the degree is complete.
5. **Positioning line.** `profileRole` currently reads "FULL STACK ENGINEER AI/ML DATA ANALYTICS". See decision D-3.
6. **Cybertwin.** Its public repository (in an organisation account) contains only Python, and its single listed contributor is a different account. The site lists a React/TypeScript/Express stack and the project is near the top of the Work list. Confirm your role and the stack, or hide it (decision D-5).
7. **Project stack claims.**
   - PrepWise lists TypeScript, but GitHub detects only JavaScript and Python.
   - Retro-Portfolio (AMBER_OS) lists Framer Motion, which was never used and is now removed.
   - Retro-Portfolio's database is listed as "Firestore (planned)", but it is in production use.
8. **Availability.** The site makes no availability claim ("open to roles"). Add one only if it is true.

## Style suggestions (optional)

- SNAKE_CASE text reads as decoration. Plain sentences are easier for recruiters and screen readers, e.g. a tagline "Building robust systems that power data-driven applications."
- Project feature lists are SNAKE_CASE tags. One short sentence per feature reads better on the case-study pages.
- Case studies: evidence-based drafts for review are in [case-study-drafts.md](case-study-drafts.md). Publish them only after editing and approving them.
