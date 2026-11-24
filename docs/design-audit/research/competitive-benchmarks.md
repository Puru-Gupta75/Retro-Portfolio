# Portfolio Benchmarking Brief: AMBER_OS Audit

**Fetched:** 2026-11-14 (all sites). **Method:** WebFetch (HTML to text), plus raw `curl` of HTML and JS bundles for client-rendered sites (daedalOS, Henry Heffernan, the Sat Naing terminal, LiveTerm), searched for UI strings.

**Limits.** A plain HTML fetch cannot show rendered layout, animation, scroll behaviour, colour, or real mobile behaviour. Those are marked **not inspected** unless the markup states them (for example, written warnings or control instructions). Typography appears only where a font name was in the HTML/CSS or in page text. Font names are known for 4 of 16 sites. "Above the fold" means the first content in the document, not a measured viewport.

**Replaced or excluded.**
- **cassie.codes** is now a farewell page ("Thanks for reading."), with no work and no navigation. Excluded.
- **poolsuite.net** returned only "Poolsuite ☼" and a boot-background preload. It is an OS-styled music product, not a portfolio. Kept as a note only.
- **leerob.com** is live but writing-only (bio, Notes, Blogs; no projects). Kept as a note.
- **LiveTerm** (liveterm.vercel.app) is a terminal template demo, not a person's portfolio. Kept as a note.
- **maximeheckel.com/about** returned 404 (the homepage works).

---

## 1. Per-site references (16)

### 1. Brittany Chiang: brittanychiang.com
- **Category:** (1) exceptional developer; (7) balance
- **Identity:** a single-page résumé site. The footer credits Next.js, Tailwind and Vercel.
- **Landing:** name, then "Frontend Engineer", then "I build accessible, pixel-perfect experiences for the web.", then the current role (Senior Frontend Engineer at Klaviyo). No CTA button. Social icons sit under the header.
- **Navigation:** "Skip to Content" link, plus in-page anchors About / Experience / Projects. "Writing" has a section but no nav link.
- **Hierarchy:** About, then Experience (6 entries: dates, role · company, description, tech tags), then Projects, then Writing.
- **Projects:** cards with linked title, description, tags and some images. Some carry metrics ("100k+ Installs", "6k+ stars and 3k+ forks"). There are no internal case studies; links go to live or external pages. A "View Full Project Archive" link goes to /archive.
- **Contact/CV:** "View Full Résumé" (/resume.pdf) inside Experience. No email or contact section.
- **Typography:** the footer says "All text is set in the Inter typeface."
- **Interaction / mobile:** not inspected.
- **Why it works:** a recruiter gets name, role, employer, dated experience, tech tags and a résumé link without leaving one page.
- **Adapt:** experience as a dated, scannable list with tags; one number per project wherever one exists.
- **Don't copy:** the layout is widely cloned, and a lookalike reads as a template. It also has no direct contact route.

### 2. Josh W. Comeau: joshwcomeau.com
- **Category:** (1) exceptional; (2) creative; (5) case study (via a build write-up)
- **Identity:** an educator's blog with whimsical UI. The markup has "Disable sounds" and "Activate dark mode" controls.
- **Landing:** logo/name, with no role line. It opens on "Articles and Tutorials".
- **Navigation:** top nav "categories / courses / goodies / About", plus Search and RSS.
- **Hierarchy:** articles, then Browse By Category, then Popular Content, then Interactive Courses, then General (About, Contact).
- **Projects:** none on the homepage. The build write-up **"How I Built My Blog" (v2)** works as a case study. Sections: "The core stack" (with versions and reasons), "Content management", "Styling and CSS" (why Linaria; why Tailwind was rejected), "Code snippets", "Database stuff", "The Details" (including "Accessibility"), and "App router vs. Pages router". It names the problems it hit (MDX migration, Linaria build errors, slow dev server) and outcomes (the Lighthouse score stayed at 88; a "2026 update" says a service shutdown made one feature single-player).
- **Contact:** a /contact page and a newsletter form.
- **Typography, animation, mobile:** not inspected.
- **Why it works:** the playful layer is opt-out: sound is a toggle, and the content stays plain text.
- **Adapt:** a "how this site was built" case study that names decisions, trade-offs and what broke. For a developer whose portfolio *is* a technical showpiece, this is the highest-value page.
- **Don't copy:** the content-first, no-role landing. It suits an established educator, not an early-career job seeker.

### 3. Maxime Heckel: maximeheckel.com
- **Category:** (1) exceptional; (2) creative (WebGL/shader work)
- **Identity:** a creative-engineering showcase.
- **Landing:** "The online home of Maxime's work", then "Hi! I'm Maxime, a frontend engineer based in New York."
- **Navigation:** top Index / About / Work / Contact. The footer has Home, Blog, **"Resume / CV"** (/cv.pdf), and socials.
- **Hierarchy:** themed work groups (for example "Shader light effects"), then the blog, then Inspiration, then employers (Tango, Docker, with date ranges and screenshots), then "Want to get in touch? Or just say Hi?"
- **Projects:** a list of title plus MM.YYYY date. Each item has **"View"** (a live demo on r3f.maximeheckel.com) or **"Read study"** (a long-form blog post). Of 15 items, 2 link to studies.
- **Contact:** an email address, behind a "verification phrase" step.
- **Interaction / mobile:** not inspected. The markup shows "Resize / Move / Rotate" labels in the Inspiration section.
- **Why it works:** dated work and a separate "View vs Read study" affordance let a viewer choose between a demo and a deep read.
- **Adapt:** label each project with what the click opens (demo, write-up or repo), and date everything.
- **Don't copy:** the contact friction (a verification step). For a job seeker, every extra step costs replies.

### 4. Rauno Freiberg: rauno.me
- **Category:** (2) creative; (6) unusual identity
- **Landing:** one sentence: name plus "Estonian interaction designer working with Vercel and Devouring Details".
- **Navigation:** inline links (Craft, History of Software Design, Projects, Field Notes, Twitter, GitHub) plus archived years 2022 and 2023 (on subdomains).
- **Projects:** link labels only on the homepage. No descriptions or dates.
- **Contact:** "Email" with copy-to-clipboard ("Copied").
- **Typography / interaction:** not inspected.
- **Why it works:** extreme restraint. A one-sentence identity, plus archived past versions kept live (this shows growth).
- **Adapt:** keep old versions reachable as dated archives instead of deleting them; copy-email feedback.
- **Don't copy:** the near-zero information density. It only works with an existing reputation.

### 5. Jhey Tompkins: jhey.dev
- **Category:** (2) creative; (4) experimental demos
- **Landing:** name, then "Designer · Engineer · Tastemaker", then "Brand Design Studio @ Shopify", then "Crafting interfaces, prototypes, and experiments for the web."
- **Navigation:** home, Index, Email (mailto), AMA (GitHub), Follow.
- **Projects:** "Latest", a numbered list of 5 prototype links under /prototypes/2026/, with no descriptions, plus "View all". There are widget placeholders (Globe, weather, Steam, Spotify) and the footer shows a commit hash ("Rev b3d54f5").
- **Contact:** mailto in the main nav. No CV.
- **Why it works:** role, employer and email are all in the first lines, even on an experimental site. The build revision in the footer is a small engineering signal.
- **Adapt:** a visible build/version stamp (fits an OS metaphor naturally, e.g. "BUILD b3d54f5"); email as a first-class nav item.
- **Don't copy:** bare prototype titles with no context.

### 6. Paco Coursey: paco.me
- **Category:** (3) minimal professional
- **Landing:** "Paco Coursey", then "Crafting interfaces", then a short bio ("Webmaster at Linear").
- **Navigation:** none separate; sections Building / Projects / Writing / Now / Connect.
- **Projects:** "name: one-line description" (for example, "⌘K: Composable command menu React component.").
- **Contact:** a "Connect" section (mailto, Twitter).
- **Why it works:** every project fits one line that says what it is. A "Now" section shows current activity.
- **Adapt:** the one-line "what it is" format for an index view, with case studies one click deeper.
- **Don't copy:** having no role or outcome detail, which gives a recruiter too little.

### 7. Emil Kowalski: emilkowal.ski
- **Category:** (3) minimal professional
- **Landing:** a course banner, then "Emil Kowalski", then "Design Engineer", then "Today" (current status, past Linear and Vercel).
- **Hierarchy:** Today, then Projects (4: name, one line, external link, e.g. Sonner, Vaul), then Writing (7, with one-line descriptions), then More (Twitter, GitHub).
- **Contact/CV:** social links only.
- **Why it works:** the "Today" status block gives honest, current availability. Projects are real, used libraries.
- **Adapt:** a current-status line ("open to SDE roles from …"), which maps cleanly onto a terminal `status` or MOTD.
- **Don't copy:** having no email or CV.

### 8. Tobias Ahlin Bjerrome: tobiasahlin.com
- **Category:** (3) minimal; (7) balance
- **Landing:** name, then "I design, tinker, & teach."
- **Navigation:** Overview / Blog / Tutorials, plus links to the projects (Moving Letters, TypeSource, SpinKit).
- **Hierarchy:** Blog., Projects., Work., Say hi.
- **Projects / Work:** Projects say what each thing is. **Work entries state the role** ("I work as a Design Engineer at GitHub", "Experience Design Director at Minecraft"). Outcomes are mostly absent.
- **Contact:** email plus "Say hi!".
- **Adapt:** separate "Projects" (things built) from "Work" (roles held), and write the role in the first sentence.

### 9. Kent C. Dodds: kentcdodds.com
- **Category:** (1) exceptional; (7) balance
- **Landing:** headline "Helping people make the world a better place through quality software." Three CTAs: **"Read the blog", "Take a course", "Learn more about Kent"**. Intro video (2:13).
- **Navigation:** Blog, Talks, Courses, Better, Discord, Calls, About, plus semantic search and a dark-mode toggle. The footer sitemap includes **Resume**, Testimonials and Credits.
- **Contact:** "Email Kent", "Call Kent", "Office hours".
- **Why it works:** explicit CTAs tied to visitor intent, multiple contact channels, and a résumé page in the sitemap.
- **Adapt:** intent-based entry points ("hiring? / exploring? / reading?"). A terminal can express these as 2–3 highlighted commands.
- **Don't copy:** the scale (Discord, courses, podcast). That is a business site.

### 10. Bruno Simon: bruno-simon.com
- **Category:** (4) interactive/experimental; (6) unusual identity
- **Identity:** a drivable 3D world.
- **Landing:** the home panel text says "My name is Bruno Simon, and I'm a creative developer (mostly for the web)… This is my portfolio."
- **Navigation:** in-world movement. A controls panel has tabs for Mouse/Keyboard, Mobile/Tablet and Gamepad ("WASD or ARROWS", "SPACE to jump", "M for map"). Options: Quality, Renderer ("WebGPU"), and "I'm stuck!" (respawn).
- **Presentation:** panels for Achievements, Circuit, Whispers, "Behind the scene" (source on GitHub, MIT; devlog playlist), and Discord.
- **Runtime state:** at fetch time the markup read "Server currently offline. Scores can't be saved."
- **Typography:** Google Fonts Amatic SC (stated and loaded); Nunito is credited.
- **Mobile:** the markup describes touch controls ("One finger moves the car"). Actual behaviour not inspected.
- **Contact/CV:** Discord DM ("Start chating"). No CV and no plain HTML fallback found.
- **Why it works:** it states who he is and that this is his portfolio in plain text, offers an escape hatch ("I'm stuck!"), and exposes the process (devlog, open source).
- **Adapt:** an explicit help/controls panel for every input mode; a "stuck?" recovery; a "behind the scenes" link to source and devlog.
- **Don't copy:** having no non-immersive route. It suits someone hired *for* WebGL; a generalist SDE needs a plain path.

### 11. Dustin Brett, daedalOS: dustinbrett.com
- **Category:** (4) OS emulation
- **Identity:** the `<title>` is "daedalOS", and the meta description is "Desktop environment in the browser". The HTML comment links the GitHub repo.
- **Landing (from preloads):** desktop icons and cached thumbnails for YouTube videos, a "Blog Posts" document, VLC, Doom, "pc" and "user".
- **Mechanics:** CSS sets `body{overflow:hidden;position:fixed}` and global `user-select:none`. There is a keyboard-focus style (`:root[data-keyboard] … :focus`). The font stack is `'Segoe UI', system-ui, Roboto…`.
- **Not inspected:** whether a résumé, contact or plain view exists. No such text was in the HTML, and the server HTML has no `<noscript>` and no name or role. The meta title names the OS, not the person.
- **Why it works:** sheer technical depth is itself the credential, and the code is open source.
- **Adapt:** visible keyboard-focus styling inside an OS shell.
- **Don't copy:** an identity that leads with the product name instead of the person, and global `user-select:none`, which blocks copying an email or a project name.

### 12. Henry Heffernan: henryheffernan.com (+ os.henryheffernan.com)
- **Category:** (4) OS/retro (3D room with a CRT running a Win-98-style OS)
- **Meta:** the title is "Henry Heffernan - Portfolio 2022". The description reads: "I'm Henry, a Software Engineer based in NY. … B.S. in Computer Science, currently looking for a full time role." Social meta title: "Henry Heffernan - Software Engineer".
- **Boot sequence (from JS strings):**
  - a BIOS screen ("HHBIOS (C)2000…", "Checking RAM :", "FINISHED LOADING RESOURCES", "All Content Loaded, launching");
  - a key hint: "… to skip memory test", with **ESC** shown in bold;
  - a warning: **"WARNING: This experience is best viewed on a desktop or laptop computer."**;
  - "Click start to begin" (a start button);
  - a WebGL fallback message: "WebGL is required to run this site…".
- **Inner OS (separate app, standalone URL):** windows titled "HeffernanOS" and "Showcase '22". Sections: About Me, Experience with dated roles ("Software Engineer", "Frontend Engineer", "Team Lead & Engineer", e.g. "Summer 2020 - Fall 2021", with duty bullets), Software Projects ("Below are some of my favorite software projects…"), Music & Sound, Art & Design, and Contact (a form with "Your name:", "Company (optional):", "Message:").
- **Résumé:** in-OS: "Need a copy of my Resume? … Click here to download it!" (a bundled PDF).
- **Mobile:** only the written desktop warning. Real behaviour not inspected.
- **Fonts (OS):** MSSerif, Millennium and Terminal (preloaded), plus Typekit.
- **Why it works:**
  - metadata states role, degree and job-seeking status, so link previews (Slack, LinkedIn) read professionally even though the page is 3D;
  - the boot can be skipped (ESC);
  - inside the fiction, content is standard résumé structure (dated roles, projects, contact form with "Company").
- **Adapt:** professional meta/OG text; a skippable boot with the key shown; a recruiter-shaped contact form ("Company (optional)"); a résumé download inside the fiction; an honest device warning.
- **Don't copy:** dependence on WebGL with only an error message as fallback, and a 2022-dated title, which reads as stale.

### 13. Sat Naing: terminal.satnaing.dev (+ satnaing.dev)
- **Category:** (4) terminal/CLI; (7) balance via a dual site
- **Terminal:** the title is "Terminal Portfolio by Sat Naing", and the meta states "full-stack developer based in Yangon, Myanmar". It uses IBM Plex Mono (Google Fonts) and is a PWA.
- **Welcome:** "Welcome to my terminal portfolio. (Version 1.3.1)", then "For a list of available commands, type `help`".
- **Commands:** about, clear, echo, education, email ("send an email to me"), **gui ("go to my portfolio in GUI")**, help, history, projects (`projects go <n>`), pwd, socials, themes, welcome, whoami. "Tab or Ctrl + i => autocompletes the command".
- **GUI site (satnaing.dev):** title "Sat Naing - A Full-stack Developer". Heading "Hi my name is Sat Naing / A Full-stack Developer", then the CTA **"Contact me!"** (mailto). Nav: Who am i? / Projects / Blog / Contact. 6 project cards (description, tech tags, GitHub and live icons; no role, problem or outcome). The terminal portfolio is itself listed as a project. Font: Jost. No résumé link.
- **Why it works:** it is the clearest pattern for terminal portfolios: **the terminal is one project among others, and a single `gui` command exits to a conventional site.** The welcome line names the one command you need.
- **Adapt:** a `gui` / `plain` command plus an always-visible clickable equivalent; tab completion; `help` surfaced in the welcome text.
- **Don't copy:** the projects as tag-only cards, and having no CV.

### 14. Rebecca M. Deprey: rebeccamdeprey.com/projects
- **Category:** (5) strong case studies
- **Index:** "Selected Engineering Work", with the promise that each case study "highlights the problem, the decisions I owned, and the resulting impact". "Featured Case Studies" have a category label (e.g. "Production AI · Measurable impact"), title, summary, **role line**, tech list and "Read the case study →". Filter tabs: All Work / Product Engineering / Creative & Developer Tools / IoT & Interactive Systems / Earlier Professional Work.
- **Case study (/projects/accessible-plugin-generator):** Role ("Software engineer, designer"), Selected technologies, Problem, Solution (with "Key design goals"), Implementation (Frontend / Backend / Tracing), Results ("260%+ increase in monthly plugin creation"). It also states the caveat that this counts all plugins, not unique creators. Closing links: "Visit the project", "Explore more case studies", "Start a conversation →".
- **CV:** not visible.
- **Why it works:** it is the most complete problem, role, decisions, result structure in the set, and it qualifies its own metric honestly.
- **Adapt:** this exact skeleton as the content model behind every project, whatever the shell renders.
- **Don't copy:** nothing structural; just don't inflate metrics to match it.

### 15. Sam Rose: samwho.dev
- **Category:** (6) unusual identity; (7) balance
- **Landing:** "I'm Sam." then "Husband, dad, programmer, whisky-drinker, writer." then "It's really nice to meet you." with a photo.
- **Navigation:** "Skip to main content", Posts, RSS, socials.
- **Hierarchy:** a section per verb: "I write.", "I newsletter.", "I podcast.", "I make quizzes.", "I ping.", "I code.", "I read." Posts appear as cards; commissioned posts are grouped by client (Encore, ngrok).
- **Contact:** a newsletter, plus /ping ("I let anyone send me a push notification at any time").
- **Why it works:** a strong personal voice with a plain, consistent structure. Grouping commissioned work by client is quiet social proof.
- **Adapt:** a playful but repeated section grammar (a terminal's natural grammar is command verbs); one memorable contact mechanic.
- **Don't copy:** no role or availability up top, and no CV.

### 16. Amelia Wattenberger: wattenberger.com
- **Category:** (6) unusual identity; (2) creative
- **Landing:** "Hi, I'm Amelia Wattenberger." then "I create things on the web, explore novel interfaces, turn data into meaning, and empower devs with AI.", then a role statement (Principal Research Engineer, GitHub Next).
- **Navigation:** a banner "this site is WIP Go to the old one ↣" (2019.wattenberger.com, still live), plus section lists.
- **Hierarchy:** "I'm thinking about…", "Previous writings", "What I'm currently noodling on" (topic tags plus descriptions), "What I've been building at work" (Code Atlas, Copilot for Docs, GitHub Blocks; one line each, "Read more").
- **Contact/CV:** none visible.
- **Why it works:** it is explicit that work-in-progress exists, and it keeps the previous version available. Work projects are separated from personal noodling.
- **Adapt:** split "work I shipped" from "experiments" (AMBER_OS's 404 mini-games belong in the second bucket).
- **Don't copy:** having no contact route.

### Notes (checked, not full references)
- **poolsuite.net:** an OS-aesthetic product. The HTML has only "Poolsuite ☼" and a boot background. Shows that a boot/desktop shell can carry a brand, but it is not a portfolio.
- **liveterm.vercel.app (template):** the server HTML is just a `visitor@liveterm:$ ~` prompt with autofocus. The JS includes "Welcome! Here are all the available commands", "Type 'sumfetch' to display summary", and a `resume` command ("Opening resume..."). Shows that the *template* default puts résumé and summary commands in the banner.
- **leerob.com:** name, then "I'm an engineer and writer.", then bio. Writing-only; a mailto exists.

---

## 2. Comparison matrix

| Site | Category | Name+role above fold? | Primary nav model | Projects as case studies? | Direct contact/CV visible? | Immersive layer optional/skippable? | Key transferable pattern |
|---|---|---|---|---|---|---|---|
| Brittany Chiang | 1, 7 | Yes (name, role, employer) | Anchor nav, single page | No (cards plus metrics; archive) | CV yes (PDF); no email | n/a | Dated experience with tags; metrics on cards |
| Josh W. Comeau | 1, 2, 5 | Name only | Top nav plus categories, search | Build write-up yes | Contact page, newsletter | Sound toggle (opt-out) | "How I built this" with trade-offs and failures |
| Maxime Heckel | 1, 2 | Yes | Top nav; footer CV | Partly (2/15 "Read study") | CV (/cv.pdf) plus email (gated) | Not inspected | Label each link: View vs Read study; dates |
| Rauno Freiberg | 2, 6 | Yes (one sentence) | Inline links | No | Copy-email | Not inspected | Archived past versions kept live |
| Jhey Tompkins | 2, 4 | Yes (role, employer) | Minimal top nav | No (bare links) | Email in nav; no CV | Not inspected | Build revision stamp; email as nav item |
| Paco Coursey | 3 | Yes (role in bio) | Sections, no nav | No (one-liners) | Email, Twitter | n/a | "Name: one-line what it is" index |
| Emil Kowalski | 3 | Yes | Sections | No (one-liners) | Socials only | n/a | "Today" status block |
| Tobias Ahlin | 3, 7 | Tagline, not title | Top nav plus sections | Work entries state role | Email | n/a | Separate Projects from Work (roles) |
| Kent C. Dodds | 1, 7 | Yes plus 3 CTAs | Top nav, search, sitemap | No (course cards) | Email/call; Resume in footer | n/a | Intent-based CTAs |
| Bruno Simon | 4, 6 | Yes, in a home panel | 3D driving, map key | No | Discord DM; no CV | No plain route found | Controls panel per input; "I'm stuck!" |
| daedalOS (Dustin Brett) | 4 | No (title is the OS name) | Desktop icons/windows | Not inspected | Not inspected | Not found in HTML | Keyboard-focus styling in an OS shell |
| Henry Heffernan | 4 | In meta/OG; in-OS About | 3D room, then OS windows | Projects plus dated roles | In-OS CV download plus form | Boot skip (ESC); no plain site | Professional OG text; recruiter-shaped contact form |
| Sat Naing (terminal) | 4, 7 | Meta yes; terminal via `about`/`whoami` | Typed commands with autocomplete | No (cards on GUI site) | `email` cmd; GUI CTA; no CV | Yes: `gui` command plus separate site | Terminal as an add-on; one-command exit to a GUI |
| Rebecca Deprey | 5 | Name in header | Header plus filter tabs | Yes: role, problem, solution, implementation, results | "Start a conversation"; no CV | n/a | Full case-study skeleton with honest metrics |
| Sam Rose | 6, 7 | Name plus persona, no job title | Skip link plus verb sections | No (post cards) | Newsletter, /ping | n/a | Consistent playful section grammar |
| Amelia Wattenberger | 6, 2 | Yes | Section lists; "old site" banner | No (one-liners plus Read more) | None visible | n/a | Split shipped work from experiments |

---

## 3. Cross-cutting patterns that raise credibility without going generic

1. **Identity sentence in the first lines, in plain text.** Give name, role and context before anything else: Brittany, Jhey, Emil, Maxime, Sat Naing (GUI). Even the most immersive site puts it in text (Bruno's "This is my portfolio"). *For AMBER_OS:* the boot log's final line or the MOTD should be a real sentence, not only a hostname.
2. **Metadata that tells the professional story.** Henry Heffernan's title, meta and OG text state role, degree and "looking for a full time role", so shared links preview well despite a WebGL page. Sat Naing's terminal meta states role and location. daedalOS's title names the OS, not the person (the counter-example).
3. **A content model with role, problem, decisions and result per project.** This is fully present only at Rebecca Deprey, and partially at Tobias (role) and Brittany (metrics). Most creative sites skip it, which is the gap to beat.
4. **Label what each link opens.** Maxime's "View" vs "Read study"; Rebecca's "Read the case study →" vs "Visit the project"; Sat Naing's separate GitHub and live icons.
5. **Write up the site's own build.** Josh's "How I Built My Blog" (decisions, rejected options, regressions, a later update) and Bruno's "Behind the scene" (source plus devlog) turn the showpiece into evidence of engineering judgment.
6. **Dated, scannable experience.** Brittany (date ranges plus tags), Henry's in-OS experience (term dates plus bullets), Maxime (MM.YYYY on every item).
7. **A current-status or availability line.** Emil's "Today", Paco's "Now", Henry's "currently looking for a full time role" (meta).
8. **Multiple obvious contact routes, with low friction.** Jhey (email in nav), Kent (email, call, office hours), Rauno (copy-email with "Copied" feedback), Henry (a form with "Company (optional)"). The counter-example is Maxime's verification step.
9. **CV reachable in one click from a predictable place.** Brittany (Experience section), Maxime (footer "Resume / CV"), Kent (footer Resume), Henry (in-OS download), LiveTerm template (`resume` command). Absent at Sam, Emil, Jhey, Rebecca, Sat Naing and Wattenberger.
10. **Craft signals that cost the reader nothing.** Jhey's footer revision hash, Rauno's and Wattenberger's archived past versions, Brittany's typeface/stack credit line. These show care without demanding interaction.
11. **Escape hatches and user control over effects.** Josh ("Disable sounds", dark mode), Bruno (Quality setting, "I'm stuck!"), Henry (ESC to skip memory test), Sat Naing (`themes`, `gui`), Brittany and Sam ("Skip to content").
12. **Separate shipped work from play.** Wattenberger ("building at work" vs "noodling"), Tobias (Work vs Projects), Rebecca ("Featured Case Studies" vs "Additional Work"). This lets experiments such as the mini-games stay without diluting the hiring signal.

---

## 4. Immersive, OS and terminal portfolios: recruiter handling and failure modes

### How the fetched examples handle recruiters

| Site | Plain view? | Skip? | Résumé up front? | Identity without interaction? |
|---|---|---|---|---|
| Sat Naing terminal | **Yes**: `gui` command, plus a separate conventional site that lists the terminal as a project | Welcome text points to `help`; tab completion | No CV anywhere; `email` command | Meta only; terminal needs `about`/`whoami` |
| Henry Heffernan | No plain HTML site found | **Yes**: ESC skips the memory test; "Click start to begin" | Inside the OS ("Need a copy of my Resume? … Click here to download it!"), not before the boot | Meta/OG strongly professional; desktop-only warning shown |
| Bruno Simon | No plain route found | "I'm stuck!" respawn; controls help per device | No CV; Discord DM | Yes: the home panel states name, role and "This is my portfolio" |
| daedalOS | Not found in server HTML (no `<noscript>`) | Not inspected | Not inspected | No: title and description name the OS, not the person |
| LiveTerm (template) | No | Banner lists commands | **Yes**: `resume` command and `sumfetch` summary offered in the welcome text | Banner says "Hi, I am …" |
| Poolsuite (product) | n/a | Not inspected | n/a | n/a |

**Observations:**
- **No fetched OS/terminal site puts a résumé link before the immersive layer.** The best puts it one command or one window away (LiveTerm's `resume`, Henry's in-OS download).
- **Only Sat Naing offers a true plain path**, and he does it by making the conventional site primary and the terminal secondary.
- **Henry's strongest recruiter feature is invisible:** the metadata. Link previews say "Software Engineer … looking for a full time role" even though the page itself needs WebGL and a click.
- **Skips are expressed in the fiction's own language** (ESC on a BIOS screen, `gui` in a shell, "I'm stuck!" in a game). This keeps identity intact, so AMBER_OS does not need a generic "Skip intro" button if an in-fiction key is shown *on screen*.

### Failure modes seen (or structurally present) in the fetched set

1. **Empty server HTML.**
   - What was seen: daedalOS and the Sat Naing terminal serve a bare root div; LiveTerm serves just a prompt.
   - Why it matters: crawlers, link unfurlers and no-JS readers get nothing beyond meta tags. Henry mitigates this only via meta.
2. **Identity hidden behind the shell.**
   - What was seen: daedalOS's title is "daedalOS". In a terminal, name and role appear only after a command.
   - Why it matters: a recruiter skimming a tab or a preview cannot tell whose site it is.
3. **Hard technology gates.**
   - What was seen: Henry's "WebGL is required to run this site" fallback, and Bruno's WebGPU renderer option.
   - Why it matters: if the gate fails, the portfolio fails. There is no content fallback.
4. **Desktop-only experiences.**
   - What was seen: Henry warns "best viewed on a desktop or laptop computer". Actual mobile behaviour was not inspected for any site.
   - Why it matters: many first looks happen on a phone, from LinkedIn or email.
5. **Dependence on live services.**
   - What was seen: Bruno's markup showed "Server currently offline. Scores can't be saved."
   - Why it matters: live features in the fiction can visibly break. Degrade them quietly.
6. **Interaction blockers.**
   - What was seen: daedalOS's global `user-select:none`.
   - Why it matters: it prevents copying an email or a project name, which is a direct recruiter cost.
7. **Staleness signals.**
   - What was seen: "Portfolio 2022" in Henry's title, and "(Version 1.3.1)" in the Sat Naing terminal.
   - Why it matters: version and year framing invites the question "is this maintained?". A version stamp should be current, as with Jhey's commit hash.
8. **Projects described only as tags inside the fiction.**
   - What was seen: Sat Naing's projects (both views), Henry's project list (intro sentence plus entries; case-study depth not verified).
   - Why it matters: immersion does not replace problem/role/outcome content.
9. **Assumed command literacy.**
   - What was seen: terminal sites rely on visitors typing `help`. Sat Naing and LiveTerm mitigate this by naming `help` in the welcome text, plus tab completion.
   - Why it matters: a non-technical recruiter may not type at all. Clickable command chips are the logical mitigation (an inference, not observed on these sites).

### Implications for AMBER_OS (principles, not visuals)
- **Make the plain route a peer, not an afterthought.** Copy Sat Naing's structure: a `gui`/`plain` route, plus the terminal listed as a featured project with its own build case study (Josh-style).
- **Put the identity sentence and a résumé path in the first screen of the boot or MOTD,** and show the skip key on screen (Henry's ESC pattern), so neither needs a typed command.
- **Write OG/meta like Henry:** role, focus and availability.
- **Render core content (name, role, projects, contact) in server HTML** so it survives no-JS, unfurlers and WebGL/animation failure.
- **Give every project Rebecca's skeleton** (role, problem, decisions, result, links labelled by destination) regardless of which shell displays it.
- **Keep the 404 anomaly mode and mini-games in an explicit "experiments" bucket** (Wattenberger/Rebecca split), never on the recruiter's critical path.
- **Never block text selection; provide copy-email feedback** (Rauno).
- **Use version stamps only if they stay current** (Jhey's commit hash, not a frozen year).

---

## Sources fetched (2026-11-14)

**Full references:**
- brittanychiang.com
- joshwcomeau.com and /blog/how-i-built-my-blog-v2/
- maximeheckel.com
- rauno.me
- jhey.dev
- paco.me
- emilkowal.ski
- tobiasahlin.com
- kentcdodds.com
- bruno-simon.com
- dustinbrett.com (HTML only)
- henryheffernan.com and os.henryheffernan.com (HTML plus JS bundle strings)
- terminal.satnaing.dev (HTML plus JS bundle) and satnaing.dev
- rebeccamdeprey.com/projects and /projects/accessible-plugin-generator
- samwho.dev
- wattenberger.com (plus 2019.wattenberger.com title)

**Notes only:**
- poolsuite.net
- liveterm.vercel.app (HTML plus JS)
- leerob.com
- cassie.codes (retired)
- maximeheckel.com/about (404)
