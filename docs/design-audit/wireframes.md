# Low-fidelity Wireframes (recommendations only)

Structural, low-fidelity layouts for the recommended **hybrid model (C)**. They show placement and hierarchy, not visual styling: the amber terminal styling still applies. Number markers `①②③` show reading priority. Widths: desktop ≥1280, tablet 768–1279, mobile <768. Companion to [../DESIGN_AUDIT_REPORT.md](../DESIGN_AUDIT_REPORT.md) §11.

---

## W1 · Boot screen (first visit to `/` only)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ AMBER_OS // BOOT                                   [ ESC ] SKIP  (always) │
│                                                                          │
│ [OK] CRT warm-up ............................................ 0.4 s       │
│ [OK] Mounting /work (4 projects) ............................ 0.8 s       │
│ [OK] Loading profile ........................................ 1.2 s       │
│                                                                          │
│ ① > PURU GUPTA — Full-stack developer (React · Node · Data), Delhi, IN    │
│   ② > Open to: software engineering roles            [ ENTER ] CONTINUE   │
└──────────────────────────────────────────────────────────────────────────┘
```

- Total ≤ 2.5 s, auto-continues. Any key or click skips. ESC is shown on screen from frame 1.
- Never shown on deep links (`/work/...`, `/about`), never on return visits, and never with `prefers-reduced-motion`, where an instant fade replaces it.
- The boot lines must be **true** (real counts from data) or plainly fictional. Avoid fake specs that read as claims ("Found 42 legacy projects").

---

## W2 · Home `/`

**Desktop (≥1280):**
```
┌ HUD (10 % height budget): AMBER_OS v1.2 · DELHI_IN            12:04:31 · [EFFECTS ON] ┐
│ NAV (left rail, 200 px)  │ MAIN (max 1120 px, 12-col)                                  │
│ [01] HOME  ◄             │ ┌──────────────────────── cols 1–8 ───────────┐┌─ 9–12 ──┐ │
│ [02] WORK                │ │ ① PURU GUPTA                                ││ photo   │ │
│ [03] ABOUT               │ │ ② Full-stack developer building React/Node  ││ (CRT    │ │
│ [04] CONTACT             │ │    apps and data dashboards.                ││  tint)  │ │
│ [05] LAB                 │ │    Delhi, India · Open to SDE roles         ││         │ │
│ ───────────              │ │ ③ [ DOWNLOAD RÉSUMÉ ]  [ EMAIL ME ]          ││         │ │
│ RESUME ↓                 │ │    GitHub ↗  LinkedIn ↗                      │└─────────┘ │
│ Ctrl K  command          │ └─────────────────────────────────────────────┘            │
│                          │ ④ > FEATURED_WORK                         view all work →   │
│                          │ ┌ card ────────┐ ┌ card ────────┐ ┌ card ────────┐          │
│                          │ │ PrepWise     │ │ Social-Lens  │ │ AMBER_OS     │          │
│                          │ │ 1-line what  │ │ 1-line what  │ │ 1-line what  │          │
│                          │ │ Role · Stack │ │ Role · Stack │ │ Role · Stack │          │
│                          │ │ Case study → │ │ Case study → │ │ Case study → │          │
│                          │ └──────────────┘ └──────────────┘ └──────────────┘          │
│                          │ ⑤ > EXPERIENCE (snapshot: latest 2 entries, link to About)   │
│                          │ ⑥ > CONTACT strip: email · LinkedIn · GitHub · résumé        │
│                          │ footer: build hash · last updated · "explore the LAB →"      │
└──────────────────────────┴─────────────────────────────────────────────────────────────┘
```

**Mobile (<768):**
```
┌ HUD (one line, 12 px): AMBER_OS · 12:04 · [FX] ┐
│ ① PURU GUPTA                                   │
│ ② Full-stack developer … · Delhi · Open to SDE │
│ ③ [ RÉSUMÉ ] [ EMAIL ]   (2 large buttons)     │
│   GitHub ↗ · LinkedIn ↗                         │
│ photo (4:3, max 240 px tall)                    │
│ ④ FEATURED_WORK (stacked cards)                 │
│ ⑤ EXPERIENCE snapshot                           │
│ ⑥ CONTACT strip                                 │
│ (padding-bottom ≥ tab bar height + 16 px)       │
├─────────────────────────────────────────────────┤
│ HOME · WORK · ABOUT · CONTACT · LAB  (tab bar)  │
└─────────────────────────────────────────────────┘
```

**Removed from Home:**
- The "SYSTEM_ACTIVITY_FEED", which is fake-timestamped project blurbs. It could be replaced later by *real* GitHub activity, or dropped.
- The duplicate "MODULE_DIRECT_ACCESS" tiles.
- The "HARDWARE_SUMMARY" stats.
- The decorative "1010…" background numerals behind the name.

---

## W3 · Work index `/work`

```
┌ ① > WORK — 1 sentence: "Selected projects; each page covers problem, my role, decisions and results." ┐
│ ② Featured (2–3) — larger cards, same anatomy as the Home cards                                       │
│ ③ All projects — compact rows:                                                                       │
│   NAME ··· one-line what it is ··· ROLE ··· STACK (3 max) ··· YEAR ··· [Case study] [Live ↗] [Code ↗]  │
│ ④ Experiments → link to /lab (games, terminal, AMBER_OS internals)                                    │
└───────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- Filters only appear when there are 8 or more projects (today there are 4).
- Drop the GRID/TIMELINE toggle, or make the timeline show real dates instead of "202X".

---

## W4 · Case study `/work/[slug]` (shareable page; the modal becomes optional quick-view)

**Desktop:**
```
┌ breadcrumb: WORK / PrepWise                                                               ┐
│ ① H1 PrepWise — AI interview-practice platform                                            │
│ ② Summary card (right column on desktop, top on mobile):                                  │
│    ROLE  | TIMEFRAME | TEAM SIZE | STACK | STATUS | [Live demo ↗] [Source ↗]               │
│ ③ Screenshot / short clip (real UI, alt text)                                             │
│ ④ > PROBLEM        2–4 sentences                                                          │
│ ⑤ > WHAT I BUILT   3–6 bullets (plain sentences, not SNAKE_CASE chips)                    │
│ ⑥ > ARCHITECTURE   diagram from systemFlow + 2–3 sentences                                │
│ ⑦ > KEY DECISIONS  2–4 decision → why → trade-off entries                                 │
│ ⑧ > RESULTS        only verified facts (users, latency, scores, awards); otherwise omit    │
│ ⑨ > LIMITATIONS & NEXT                                                                    │
│ ⑩ footer: ← previous · next → · [ Contact me about this ]                                 │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

- Text column max ≈ 70ch. The summary card is sticky on desktop.
- Mobile order: ① ② (as a stacked definition list) ③ ④ …

---

## W5 · About `/about`

```
① H1 About + 2–3 sentence professional summary (mixed case)          [ DOWNLOAD RÉSUMÉ ]
② > EXPERIENCE   (reverse-chronological; each entry:)
     Role — Organisation · Location · Mon YYYY – Mon YYYY
     • 2–4 bullets: what you did, with what, result
③ > SKILLS        grouped (Languages · Frontend · Backend · Data · Tools);
                  every group visible (no collapsed groups); optional "used in: PrepWise, …" links
④ > EDUCATION     Degree — Institution · years (normal case, real names)
⑤ > LEADERSHIP & ACTIVITIES   (hackathon lead, event manager, NSS, UBA) with 1 line each
⑥ photo (smaller than on Home) — optional
```

Remove the fake "LATENCY / UPTIME / SYSTEM_ID", "MODULE_AVAILABILITY" and "KERNEL_VER" blocks. Availability belongs in one plain sentence near the top.

---

## W6 · Contact `/contact`

**Desktop:**
```
┌ ① H1 Contact — "Best way to reach me: email. I reply within N days." (owner to set) ┐
│ ② puru…@… (visible text)  [ Copy ] [ Open mail app ]                                │
│ ③ LinkedIn ↗ · GitHub ↗ · Résumé ↓                                                  │
│ ④ Short form: Name · Email · Company (optional) · Message · [ Send ]               │
│    labelled fields, inline validation on blur, explicit success/failure text        │
│ ⑤ (optional, desktop only) terminal-style status log beside the form, decorative   │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

- **Mobile order:** ① ② ③ ④. The decorative log is hidden on mobile, and is never shown above the form.

---

## W7 · Lab `/lab`

```
① H1 LAB — "AMBER_OS internals and experiments"
② How AMBER_OS was built → case study (architecture, CRT pipeline, accessibility/perf choices)
③ Command terminal (desktop/tablet) with clickable command chips: help · work · about · play snake
④ Games + leaderboard
⑤ Display controls: Effects ON/OFF · Scanlines · Lens · Sound · Motion
⑥ Diagnostics (FPS, memory) — clearly labelled as live readings of *your* browser
```

---

## W8 · 404 anomaly (kept)

```
SYSTEM ANOMALY DETECTED — route /projects not found
[ RETURN HOME ]  [ VIEW WORK ]  [ TRY THE TERMINAL ↓ ]     ← visible buttons, focusable
terminal (help · fix · home · play …)
```

- The nav should stay usable: dim it and keep its real labels, rather than "UNKNOWN".
- The HUD must not overlap the H1 on mobile.
