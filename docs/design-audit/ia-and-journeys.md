# Information Architecture and User Journeys

Supporting material for [../DESIGN_AUDIT_REPORT.md](../DESIGN_AUDIT_REPORT.md). The **current** diagrams describe the live site at https://portfolio-puru-gupta.vercel.app/ as inspected on 2026-11-14. The **proposed** diagrams are recommendations only; nothing has been built.

## 1. Current information architecture (observed)

```mermaid
flowchart TD
  BOOT[["First visit to ANY route:<br/>boot log ≈9.4 s desktop / ≈11.1 s throttled mobile<br/>(skippable with any key or click)"]] --> SHELL
  SHELL["Shell: HUD (version, location, clock, uptime) + nav [01]–[05] + Ctrl/Cmd+K palette (undocumented)"]
  SHELL --> HOME["/ HOME<br/>name slug + 10 px role line, photo,<br/>GITHUB · LINKEDIN · EMAIL(copy) · RESUME chips,<br/>'activity feed' (project blurbs), nav tiles (duplicate), 'hardware summary'"]
  SHELL --> PROFILE["/profile PROFILE<br/>role headline, fake latency/uptime stats,<br/>skills tree (2 of 4 groups collapsed), 1 experience entry,<br/>education ×3, achievements ×4, 'MODULE_AVAILABILITY'"]
  SHELL --> ARCHIVE["/archive ARCHIVE<br/>filters ALL/AI/OTHER/FULLSTACK/DATA, GRID/TIMELINE,<br/>4 project cards"]
  ARCHIVE --> MODAL["Project detail overlay (no URL, no Esc)<br/>overview, feature chips, stack, LIVE_DEMO / VIEW_SOURCE_CODE"]
  SHELL --> UPLINK["/uplink UPLINK (contact)<br/>form + fake 'transmission' console + 4 link chips"]
  SHELL --> SYSTEM["/system SYSTEM<br/>sync panel, FPS/memory, logs, command terminal (desktop/tablet),<br/>audio/CRT/display controls, reset/wipe"]
  SYSTEM -. "typing 'admin'" .-> ADMIN["/admin (hidden)"]
  SYSTEM -. "play <game>" .-> GAMES["Snake · Pong · Runner · Memory"]
  ANY["Any unknown URL"] --> ANOM["ANOMALY mode: red theme, nav = UNKNOWN ×5,<br/>emergency terminal (help, fix, home, play, leaderboard)"]
  ANOM -. "type 'home' or 'fix' (30 %)" .-> HOME
  ANOM -. "play <game>" .-> GAMES
  PDF["/resume.pdf (300 KB)"]
  HOME --> PDF
  UPLINK --> PDF
```

**Observed problems in this structure:**
- Five top-level sections, two of which (SYSTEM and, partly, HOME) carry no evidence about the candidate.
- Contact sits behind the label "UPLINK".
- Projects have no addressable pages.
- The 404 path has no visible exit.
- The boot sequence sits in front of every route, including deep links.

## 2. Proposed information architecture (recommendation: hybrid model C)

```mermaid
flowchart TD
  ENTRY["Any entry URL"] -->|"first visit to / only:<br/>≤2.5 s boot showing name + role + 'ESC skip'"| HOME
  ENTRY -->|"deep link: no boot"| PAGE[Requested page]
  NAV["Persistent nav (visible labels, terminal styling kept):<br/>[01] HOME · [02] WORK · [03] ABOUT · [04] CONTACT · [05] LAB<br/>+ always-visible: RESUME ↓ · EFFECTS ON/OFF"]
  HOME["/ — Identity sentence, availability, primary CTAs,<br/>3 featured case studies, experience snapshot, contact strip"]
  WORK["/work — project index (featured first, one-line 'what it is', role, links)"]
  CASE["/work/[slug] — shareable case study<br/>(summary, role, problem, approach, decisions, results, links)"]
  ABOUT["/about — summary, experience (dated, bullets), skills with evidence,<br/>education, leadership, résumé"]
  CONTACT["/contact — email (visible + copy + mailto), LinkedIn, GitHub, résumé, short form"]
  LAB["/lab — the AMBER_OS playground:<br/>terminal, system diagnostics, CRT controls, games + leaderboard,<br/>'How AMBER_OS was built' case study"]
  NF["404 anomaly mode (kept) + visible [ RETURN HOME ] / [ VIEW WORK ] chips"]
  NAV --- HOME & WORK & ABOUT & CONTACT & LAB
  WORK --> CASE
  HOME --> CASE
  CASE --> CONTACT
  LAB --> CASE
  NF --> HOME
```

**Mapping from current to proposed:**

| Current | Proposed | Note |
|---|---|---|
| `/` | `/` | Restructured content (see wireframes) |
| `/archive` + modal | `/work` + `/work/[slug]` | `/archive` redirects to `/work`; the modal can remain as a quick-view that links to the full page |
| `/profile` | `/about` | Redirect |
| `/uplink` | `/contact` | Redirect; "UPLINK" can survive as a secondary label (`[04] CONTACT // UPLINK`) |
| `/system` | `/lab` | Diagnostics, terminal, games and controls move here |
| Ctrl/Cmd+K palette | Kept, and documented in the nav footer ("Ctrl K — command") | Uses the same command engine as the terminal |
| Keys 1–5 | Kept only when the nav has focus, or behind an "enable shortcuts" setting | WCAG 2.1.4 |

## 3. User journeys

### 3.1 Recruiter / talent-acquisition screener (non-technical, time-boxed, often on mobile from LinkedIn or email)

**Goal:** confirm who this is, their role, level and location, get the résumé, and know how to reach them, in under a minute.

**Current journey (observed, desktop first visit):**

```mermaid
journey
  title Recruiter, current site (first visit, desktop)
  section Arrive
    Boot log runs ~9.4 s before any content: 1: Recruiter
    Reads "PURU_GUPTA" + 10 px "FULL_STACK_ENGINEER_WITH_DATA_INTELLIGENCE": 2: Recruiter
  section Qualify
    Looks for experience: not on Home; must guess "PROFILE": 2: Recruiter
    Profile: 1 entry "Trainee", description is just the organisation name: 2: Recruiter
  section Act
    RESUME chip opens PDF in new tab: 4: Recruiter
    EMAIL chip copies silently to clipboard; address never shown: 2: Recruiter
    Contact page is labelled "UPLINK": 2: Recruiter
```

**Proposed journey:**

```mermaid
journey
  title Recruiter, proposed hybrid
  section Arrive
    ≤2.5 s boot (or none on deep links) ends on name + role sentence: 4: Recruiter
    Above the fold: role, location, availability, Résumé + Email buttons: 5: Recruiter
  section Qualify
    Experience snapshot + 3 featured projects on Home: 5: Recruiter
  section Act
    Résumé download, visible email with mailto + copy, LinkedIn: 5: Recruiter
```

### 3.2 Technical hiring manager / engineering lead (technical, reads 1–2 projects in depth, opens GitHub)

**Goal:** judge engineering depth, ownership and judgement from 1–3 projects, then decide whether to interview.

**Current journey (observed):**
1. HOME → ARCHIVE (via the sidebar or tiles).
2. Filter chips (unnecessary for 4 projects).
3. Click a card → overlay. The overlay is clipped inside the content column, scrolls separately, and has no Esc or shareable URL.
4. Reads the overview paragraph, 8–21 SNAKE_CASE feature chips, and a stack list. **No problem statement, role, decisions, trade-offs, results or limitations.**
5. VIEW_SOURCE_CODE → GitHub (repo READMEs not audited here).
6. Cannot send a link to a colleague for the specific project.

**Proposed journey:**
1. HOME featured case-study card → `/work/prepwise`.
2. Reads the summary block: role, timeframe, stack, links.
3. Reads problem → approach → key decisions → results (verified numbers only) → limitations and next steps.
4. Architecture diagram (from the existing `systemFlow` data).
5. "Source" and "Live" links, labelled by destination.
6. "Next case study" or "Contact".
7. Copies the URL to share.

### 3.3 Curious developer / peer (explores for fun, likely desktop)

**Goal:** enjoy the craft and see how it was built.

- **Current:** well served by the terminal, games and anomaly mode, but there's no write-up of how it works.
- **Proposed:** `/lab` gathers the playful systems, plus a "How AMBER_OS was built" case study. This turns the craft into hiring evidence too (pattern seen in the competitive research: Josh Comeau's build write-up, Bruno Simon's "Behind the scene").
