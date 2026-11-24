# Research brief: audiences of an immersive terminal-style developer portfolio

Prepared 2026-11-14. Subject: an early-career developer portfolio built as an amber-CRT "terminal operating system" (boot sequence, typed commands, CRT effects, games on the 404 page, number keys 1-5 for navigation).

**How to read this brief.** Every claim cites a numbered source; the bibliography gives each source's date and evidence type. Claims fall into three labelled tiers:

- **(R) Research-backed:** controlled studies, eye-tracking, large surveys, or normative standards (WCAG is normative, not empirical, but it is the compliance bar).
- **(C) Industry convention:** vendor or official guidance, and widely adopted practice.
- **(P) Practitioner opinion:** blogs, books, interviews, HN and dev.to threads. These are informative but anecdotal.

**Verification notes**

- The Ladders "6-7 seconds" figure was checked only through secondary coverage. Its methodology is under-documented (see A).
- The original HackerRank 2018 PDF could not be parsed. Its figures come from HackerRank's own research page (mirror).
- No peer-reviewed study of *developer* portfolio usability was found. The closest primary evidence is NN/g's survey of UX hiring managers.
- No research was found on text-shadow glow or halation and legibility. Treat any such claim as unverified.
- Not verified, and therefore not used: a Pragmatic Engineer article specifically on portfolios; Julia Evans or Lee Robinson posts; Hired and Stack Overflow survey data on portfolios; and a primary source for "mystery meat navigation".

---

## A. Recruiters and talent acquisition

### Key findings

**(R) First-pass screening is very short, but the figure is weak evidence.**
- Ladders' 2018 eye-tracking study reported an average initial resume screen of **7.4 seconds**, up from **6 seconds** in its 2012 study [1].
- The 2018 study had two stages: recruiters were first timed sorting a stack of resumes, then eye-tracked in a lab [1][2].
- The report does not give the number of recruiters, their experience, the job types, the resume lengths, or how often the study was repeated [2].
- The figure measures the initial screen only, not the decision as a whole [2].
- Quote it as "a vendor study reported ~7 s for a first pass", not as an established constant.

**(R, weak) What held recruiters' attention in that study** [1]:
- Helped: simple layouts, clear section and job-title headers, F/E-pattern friendly structure, bold titles, and bulleted accomplishments.
- Hurt: clutter, little white space, multiple columns, long sentences, missing headers, and text that doesn't guide the eye down the page.

**(R) Resumes remain the first gate.**
- In HackerRank's 2018 survey, **81% of hiring managers** used resumes as the first screening step [3].
- Basis: 39,441 developer respondents, surveyed online 16 Oct-1 Nov 2017, plus 7,000+ employer respondents [3].
- Only **55% of developers** felt resumes reflected their abilities [3].

**(R) Employers value proven work over credentials** [3]:
- An "overwhelming majority" of hiring managers look for proven skill: previous work, years of experience, projects or GitHub.
- "9 out of 10" cite previous experience and years of experience.
- **Small companies value the portfolio more: 80% vs 66% at large companies.**
- Degree prestige and certificates rank lowest.

**(P) What a recruiter scans for, from an engineer-turned-author.** Gergely Orosz (2020) says recruiters do a few-second scan for:
- location;
- years of experience;
- languages and technologies;
- titles and company names.

A full second read happens only if that scan matches [4]. Orosz also states that at tech companies a human reads every resume and ATSs do not auto-reject [4].

**(C) The candidate's footprint is read as a set of linked artefacts** [4]:
- the resume is the primary document, and its goal is to earn a recruiter call;
- the GitHub profile README presents you and your key projects;
- LinkedIn should be kept current.

**(R) Recruiting is skills-centric.** LinkedIn's Economic Graph promotes skills-based hiring [12]. Skill keywords visible in text therefore matter, both for recruiter search and for human scanning.

**(P) Recruiters may not open portfolio sites at all.** In a 2021 informal survey of "60+" hiring managers (self-selected; results shown only as charts) [7]:
- the majority said they would look at a personal site;
- many said a candidate without one would not be disadvantaged;
- the author concluded "it wouldn't matter much if you didn't have a website at all";
- the write-up warns "a bad design can make you look incompetent";
- commenters reported rejecting over-engineered or poorly built portfolio sites.

### Implications for an immersive terminal-style portfolio

- The first seconds decide whether a non-technical screener continues [1][4]. Name, role, location or availability, core stack, and contact must be visible **without typing a command or waiting for a boot sequence**.
- Provide a one-click resume (PDF) and plain links to GitHub and LinkedIn. Recruiters triangulate across these artefacts [4], and the resume is still the first gate [3].
- Use clear headings and job titles, and avoid dense multi-column clutter. These were the attention-holding and attention-losing features in the eye-tracking study [1].
- The novelty does not compensate for missing basics. Practitioners warn that a site can hurt if it looks over-engineered or broken [7].

---

## B. Technical hiring managers and engineering leads

### Key findings

**(R, adjacent field) Hiring managers want process, role and outcomes, not just artefacts.** NN/g surveyed **204 UX hiring managers** (2019) [5]. They asked for:
- the problem;
- the candidate's role and collaboration;
- constraints and timeline;
- how the solution was reached;
- challenges and abandoned concepts;
- impact;
- what was learned.

They also advised:
- **3-5 detailed case studies**, quality over quantity;
- portfolios that are scannable, because hiring managers "very rarely" read word for word.

This is UX-specific, but it is the only primary survey of portfolio reviewers found.

**(P) Developer-portfolio guidance converges on a curated "highlight reel".** Josh Comeau (book c. 2020) recommends:
- "between 2 and 5 projects";
- a portfolio as a "highlight reel", not an archive;
- using the site to "guide prospective employers through your work", explaining technical decisions [6].

**(P) Impact and specificity convince.**
- Orosz advises quantifying results, using active language, naming specific technologies, and putting the most relevant material first [4].
- In an interview, he says internal project names mean nothing to a hiring manager, but impact does [34].

**(P) GitHub is skimmed for structure and talking points.**
- A hiring manager on HN (2019) "glance[s]" at GitHub and opens anything interesting, mainly as interview talking points [8].
- Common practitioner advice for project READMEs [33]:
  - state the purpose immediately;
  - show how to run the project;
  - pin a few polished repos;
  - prefer deployed demos;
  - avoid empty forks and exposed secrets.

**(R) Interview formats.** CoderPad/CodinGame surveys (2022) found that developers preferred technical tests, then take-home projects; recruiters ranked take-homes 5th [11]. The 2024 edition drew on 13,000+ developers and 5,500 HR respondents [10]. Implication: a portfolio supplements assessment rather than replacing it.

**(P) Ownership signals.** Across the practitioner sources [4][6][33], ownership shows through:
- explained decisions and trade-offs;
- the candidate's own role;
- measurable results;
- runnable code.

No research source quantifies which signal matters most.

### Implications for an immersive terminal-style portfolio

- Each project needs a readable case study: problem, your role, decisions and trade-offs, result, and links to the live demo and repo. Use structured headings, not only terminal output [5][6].
- Keep it to 2-5 strong projects [5][6].
- The terminal OS can itself be a featured case study. It demonstrates front-end craft, so document its architecture, performance and accessibility decisions.
- The same practitioners who praise craft also flag over-engineering [7]. Make the engineering judgement explicit, for example why the site degrades gracefully.

---

## C. Early-career vs experienced candidates

**(P) Orosz [4]:**
- Early-career candidates should lead with internships and real work, then open source, education, standout projects, and leadership.
- **Personal projects matter most early on**, and should be beyond "Hello, world".
- With experience they count for less (except notable open-source work).
- Experienced candidates lead with current company, title and core technologies.

**(R) NACE Job Outlook 2025** (US employers hiring new graduates), via a secondary summary [9][36]:
- employers most often seek evidence of **problem-solving (~88%)** and **teamwork (~81%)** on resumes;
- internships in the industry are rated relevant by **~84%**;
- fewer than 40% screen by GPA.

These figures come from career-centre summaries; check them against the NACE report before quoting.

**(P) Portfolio sites matter more for the inexperienced.** Practitioners report that a site is looked at more when a candidate lacks experience [7]. The quantified figures circulating online (e.g. "65% would definitely look") could not be verified in the source text, so do not cite them.

**(R) Small employers value portfolios more** [3], and these are often the realistic first employers for juniors.

### Implications

- For an early-career developer, projects and the portfolio carry more weight than for a senior [3][4]. The portfolio's *content* (projects, internship and current work, problem-solving evidence) is the asset, and the theme is the frame.
- Make problem-solving and teamwork visible in each write-up: the attributes employers report seeking [9].

---

## D. HCI, usability and accessibility for an immersive terminal-style site

### D1. Intros, waiting and response time

**(R) The three response-time limits are 0.1 s, 1 s and 10 s** [13]:
- 0.1 s feels instantaneous;
- 1 s keeps the flow of thought;
- 10 s is the limit for keeping attention, and beyond it users want to do other things.
- Waits of 1-10 s need feedback.
- Originally 1993, reaffirmed later; based on human perception.

**(P / historical) "Skip intros".** Jakob Nielsen is quoted calling site intros "skip intros", because users want to skip them as fast as possible [19]. This is a press quote, undated (Flash era); no current NN/g splash-screen article was located.

**(C) Animations should not block content.** The Opquast web-quality checklist (rule 127) says an animation must not block access to navigation or content. A splash animation must offer a link for direct access without waiting for it to end [20].

**(R / C) Keep UI animation short.** NN/g recommends [17]:
- about 100 ms for simple feedback;
- 200-300 ms for larger changes, and generally 100-400 ms;
- 500 ms or more "feel like a drag";
- the more frequently an animation is seen, the shorter and subtler it should be.

### D2. Command line vs recognition; scanning; hidden navigation

**(R / C) Command lines rely on recall.** NN/g (2024): "Command-line interfaces are based on recall" (users must remember commands), while menus support recognition [14]. Generic tutorials are poorly retained, so contextual tips and visible labels help [14].

**(R) People scan rather than read.** Eye-tracking shows F-shaped scanning on unformatted text when users are task-driven [15]. Mitigations [15]:
- put key points first;
- use distinct headings that start with information-carrying words;
- bold key phrases;
- use bullets;
- write descriptive links.

**(R) Hidden navigation hurts, more so on desktop.** NN/g's 2016 study (179 participants; 99 desktop, 80 mobile; six sites) found [16]:
- hidden navigation was less discoverable and slower to find on desktop: about 31 s vs 23-26 s for visible or combo navigation;
- on one site, only 17% used the hidden menu, against a 42% average.

A typed command, or an unlabelled number-key shortcut, is an even stronger form of hidden navigation (inference from [14][16]).

**(P) Hiring readers skim** [5][33], which compounds the scanning findings above.

### D3. WCAG 2.2 AA criteria that matter here

WCAG 2.2 is the W3C Recommendation (Oct 2023, updated Dec 2024) [23].

| SC | Requirement (paraphrased from normative text) | Why it matters for this site |
|---|---|---|
| 1.4.3 Contrast (Minimum), AA | Text needs 4.5:1, or 3:1 for large text [23] | Dimmed amber "secondary" text, scanline overlays and vignettes can push text below 4.5:1. Measure the final rendered colours. A glow is not a substitute. |
| 1.4.11 Non-text Contrast, AA | UI components and graphical objects need 3:1 [23] | Prompt cursor, borders, focus rings, game controls. Dimming overlays can fail this [25]. |
| 1.4.4 Resize Text, AA | Text resizable to 200% without loss [23] | Fixed-grid terminal layouts often clip. |
| 1.4.10 Reflow, AA | No 2-D scrolling at a 320 CSS px width [23] | Monospace lines and ASCII art must wrap, or be exempt as essential. |
| 1.4.12 Text Spacing, AA | No loss with line-height 1.5, paragraph spacing 2x, letter spacing 0.12em, word spacing 0.16em [23][29] | Terminal line-boxes and character-cell layouts break under user spacing. |
| 2.1.1 Keyboard, A | All functionality via keyboard [23] | Clickable output must also be focusable. |
| **2.1.4 Character Key Shortcuts, A** | A single-character shortcut (letter, number, punctuation, symbol) must be one of: turn-off-able, remappable, or active only when its component has focus [24] | **Global 1-5 navigation keys fail unless one of those three applies.** Such keys are easily triggered by speech-input users [24]. |
| 2.2.2 Pause, Stop, Hide, A | Auto-starting motion or blinking lasting >5 s alongside other content needs pause, stop or hide. Auto-updating content needs control, with no 5 s exemption [27] | Continuous flicker or scanline animation, a blinking cursor and a long boot log. |
| 2.3.1 Three Flashes, A | Nothing flashes more than 3 times per second above thresholds [23] | CRT flicker and glitch effects. |
| 2.3.3 Animation from Interactions, AAA | Motion triggered by interaction can be disabled [28] | Beyond AA, but it is what reduced-motion support delivers. |
| 2.4.7 Focus Visible, AA | Keyboard focus indicator visible [23] | Custom CRT styling often removes outlines. |
| **2.4.11 Focus Not Obscured (Min), AA** | A focused component is not *entirely* hidden by author content. Sticky headers and footers are the typical failure (F110) [25] | **Fixed HUD overlays and status bars must not cover focused items.** Use scroll-padding or reserve layout space. |
| 2.5.8 Target Size (Min), AA | Targets at least 24x24 CSS px, with spacing, inline and equivalent exceptions [26] | Small clickable command chips and window controls. |
| 3.3.1 / 3.3.3 Error Identification / Suggestion, A / AA | Errors identified in text; suggestions given when known [23] | "command not found" should suggest valid commands, and contact-form errors must be explicit. |
| 4.1.2 Name, Role, Value, A | Custom widgets expose name, role and state [23] | Faux windows, toggles and games. |
| 4.1.3 Status Messages, AA | Status messages programmatically determinable without focus [23] | Terminal output and "message sent" confirmations need a live region. |

**(C) Respect `prefers-reduced-motion`.** MDN (updated 2026-06-10) documents `prefers-reduced-motion: reduce` and its OS mappings (Windows 11 "Animation effects", macOS or iOS "Reduce motion", Android "Remove animations") [30]. It warns that scaling and panning can trigger vestibular symptoms and suggests replacing them with gentler effects such as fades [30].

**(C) Form usability.** Baymard's research supports inline validation [22], provided it:
- avoids premature errors;
- removes the error once the field is fixed;
- uses positive confirmation.

Relevant to any contact form.

### D4. Typography, all caps, light-on-dark and glow

**(R) Dark backgrounds usually read worse for normal vision.** NN/g (2020) summarises the research [18]:
- for people with normal vision, light mode (dark text on light) performs better most of the time;
- the gap widens as font size decreases;
- in daytime, polarity had no measurable effect on glanceable reading, but at night light mode was better and small text was harder in dark mode;
- some users with cloudy ocular media read better in dark mode.

NN/g advises offering the choice rather than forcing one [18]. Several of the cited studies used CRT displays [18].

**(R) All caps: mixed evidence.**
- For low-vision readers at small sizes (twice acuity), uppercase read faster. The advantage disappeared at larger sizes (Arditi & Cho 2007) [21].
- The often-repeated claim that all caps is "10-20% slower" for normal readers was not verified to a primary source.
- Safe position: avoid all caps for body text, and keep it for short labels.

**(Unverified) Glow and halation.** No study was located on CSS text-shadow glow and legibility. Glow does not change the measured WCAG contrast of the glyph against its background [23], so any legibility claim for glow is opinion.

**(C) Minimum font size.** WCAG sets no minimum font size; it relies on resize (1.4.4) and contrast [23]. The NN/g evidence that small text suffers more on dark backgrounds [18] argues for generous sizes in a dark theme.

### Implications for an immersive terminal-style portfolio

1. **Boot sequence.** Make it skippable instantly (any key or click, with a visible "skip"), remember the skip, and keep it under about 1-2 s or offer it once only [13][17][19][20]. Never let it gate the content. If it runs longer than 5 s alongside other content, provide pause, stop or hide [27].
2. **Dual navigation.** Pair the command line with visible, labelled links or menus. A terminal alone forces recall [14] and hides navigation [16]. Show the available commands persistently (e.g. a `help` hint, or clickable command chips at least 24 px [26]).
3. **Number-key shortcuts 1-5.** Scope them to when the terminal or menu has focus, or provide a toggle to turn them off or remap them, to meet 2.1.4 [24]. Do not hijack digits while a text input (the command line or a contact form) is focused.
4. **CRT effects.** Disable flicker, scanline animation and glitches under `prefers-reduced-motion` [30], keep flashes at or under 3 per second [23], offer a visible "effects off" toggle [27], and verify that contrast survives the overlays [23].
5. **HUD and fixed bars.** Ensure they never fully cover focused elements (2.4.11, F110) [25], and keep a visible focus ring [23].
6. **Readability.** Use mixed-case body text and generous size and line-height, test with 1.4.12 spacing [29], provide reflow at 320 px [23], and consider a light or "plain" reading mode [18].
7. **Errors.** Answer unknown commands with suggestions (3.3.3) [23], and announce output through a live region (4.1.3) [23].
8. **404 games.** They are fine as optional delight, but must be keyboard-operable with accessible names [23], and the page must still offer a clear way home.

---

## E. SEO and social previews of client-rendered portfolios

**(C) Google can render JavaScript, but with caveats.** Google's JavaScript SEO basics [31] says:
- Googlebot queues pages for rendering, which may take "a few seconds or longer";
- it still recommends server-side or pre-rendering because "not all bots can run JavaScript";
- only `<a href>` links are discoverable, so routing should use the History API, not fragments;
- titles and meta descriptions can be set by JavaScript;
- SPAs should avoid soft 404s by redirecting to a real 404 URL or adding `noindex`.

**(C) Over-use of client-side rendering risks visibility.** Google's Martin Splitt, as reported by Search Engine Journal, warns that over-relying on client-side rendering risks content-visibility issues [32].

**(P) Social link previews need the tags in the initial HTML.** Developer write-ups consistently report that social link-preview scrapers read the initial HTML and do not run JavaScript, so Open Graph tags injected on the client are missed [35]. No official LinkedIn, X or Meta document was verified, so treat this as strong practitioner consensus.

### Implications

- Server-render or statically generate real HTML for the name, role, project text and OG tags. A recruiter pasting the link into LinkedIn or Slack should see a proper card [31][35].
- Make every project reachable by a real URL and `<a href>` [31]. Return a true 404 status, or `noindex`, for the game 404 page [31].

---

## Bibliography

| # | Title | Publisher / author | Date | URL | Relevance | Evidence type |
|---|---|---|---|---|---|---|
| 1 | Eye-tracking study shows recruiters look at resumes for 7 seconds | HR Dive (on Ladders 2018 study) | 2018-11-08 | https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-7-seconds/541582/ | 7.4 s vs 6 s, layout factors | Secondary report of vendor research (R, weak) |
| 2 | Is the 6-Second Resume Scan a Myth? | ERE, Susan Gygax | 2020-10-20 | https://www.ere.net/articles/is-the-6-second-resume-scan-a-myth | Methodology gaps in the Ladders studies | Industry critique |
| 3 | 2018 Developer Skills Report | HackerRank (research page mirror; original at research.hackerrank.com/developer-skills/2018) | 2018 (fieldwork Oct-Nov 2017) | https://researchhr.wpengine.com/research/developer-skills/2018 | 81% use resumes first; 80% vs 66% portfolio; proven skill over degrees | Large survey (R) |
| 4 | How to write an effective developer resume: advice from a hiring manager | Stack Overflow Blog, Gergely Orosz | 2020-11-25 | https://stackoverflow.blog/2020/11/25/how-to-write-an-effective-developer-resume-advice-from-a-hiring-manager/ | Recruiter scan items; early-career vs experienced ordering | Practitioner (P) |
| 5 | 5 Steps to Creating a UX-Design Portfolio | Nielsen Norman Group, Rachel Krause | 2019-08-04 | https://www.nngroup.com/articles/ux-design-portfolios/ | 204 hiring managers; case-study elements; 3-5 projects; scannable | Survey (R, adjacent field) |
| 6 | Building an Effective Dev Portfolio | Josh W. Comeau | Undated page (book c. 2020) | https://joshwcomeau.com/effective-portfolio/ | 2-5 projects; highlight reel; guide employers | Practitioner (P) |
| 7 | This survey among 60+ hiring managers reveals: don't waste your time on a (React) portfolio website | dev.to, Profy.dev | 2021-08-06 | https://dev.to/profydev/this-survey-among-60-hiring-managers-reveals-don-t-waste-your-time-on-a-react-portfolio-website-17ge | Sites are looked at but add little; bad design hurts | Informal survey (P) |
| 8 | HN discussion on GitHub profiles in hiring | Hacker News | 2019 | https://news.ycombinator.com/item?id=19413348 | Hiring manager "glances" at GitHub for talking points | Practitioner (P) |
| 9 | The attributes employers look for on new grad resumes | NACE (press) | Undated (2024-25) | https://naceweb.org/about-us/press/the-attributes-employers-look-for-on-new-grad-resumes-and-how-to-showcase-them | Problem-solving and teamwork top attributes | Employer survey (R) |
| 10 | State of Tech Hiring 2024 | CoderPad | 2024-01 | https://coderpad.io/wp-content/uploads/2024/01/CoderPad-State-of-Tech-Hiring-2024-1.pdf | 13k developers / 5.5k HR sample | Survey (R) |
| 11 | CodinGame & CoderPad Tech Hiring Survey 2022 | CodinGame / CoderPad | 2022 | https://www.codingame.com/work/codingame-coderpad-tech-hiring-survey-2022/ | Assessment-format preferences | Survey (R) |
| 12 | Skills-Based Hiring (March 2025) | LinkedIn Economic Graph | 2025-03 | https://economicgraph.linkedin.com/content/dam/me/economicgraph/en-us/PDF/skills-based-hiring-march-2025.pdf | Skills-centric hiring context | Platform data (R) |
| 13 | Response Times: The 3 Important Limits | NN/g, Jakob Nielsen | 1993, updated 2014 | https://www.nngroup.com/articles/response-times-3-important-limits/ | 0.1 / 1 / 10 s limits | Research synthesis (R) |
| 14 | Memory Recognition and Recall in User Interfaces | NN/g, Raluca Budiu | 2024-01-15 | https://www.nngroup.com/articles/recognition-and-recall/ | Command lines rely on recall; labels and contextual tips | Research synthesis (R) |
| 15 | F-Shaped Pattern of Reading on the Web | NN/g, Kara Pernice | 2017-11-12 (reviewed 2026-08-19) | https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ | Scanning behaviour and mitigations | Eye-tracking (R) |
| 16 | Hamburger Menus and Hidden Navigation Hurt UX Metrics (desktop) | NN/g, Pernice & Budiu | 2016 | https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/ | Hidden navigation slower and less used | Quantitative study (R) |
| 17 | Executing UX Animations: Duration and Motion Characteristics | NN/g, Page Laubheimer | 2020-02-09 | https://www.nngroup.com/articles/animation-duration/ | 100-400 ms; 500 ms+ drags | Guidance (C) |
| 18 | Dark Mode vs. Light Mode: Which Is Better? | NN/g, Raluca Budiu | 2020-02-02 | https://www.nngroup.com/articles/dark-mode/ | Light mode better for normal vision; small text worse in dark | Research synthesis (R) |
| 19 | Glamour obscures basics of net use (Nielsen "skip intros" quote) | NZ Herald, Adam Gifford | Undated (c. 2000s) | https://nzherald.co.nz/technology/glamour-obscures-basics-of-net-use/N73AJEXABBB23I4EM7CJU5AJ3A | Intros are skipped | Expert quote (P) |
| 20 | Rule 127: animation does not block access to navigation or content | Opquast | Undated | https://checklists.opquast.com/en/web-quality-assurance/the-course-of-video-or-any-animation-does-not-block-access-to-navigation-or-content | Splash must offer direct access | Quality checklist (C) |
| 21 | Letter case and text legibility in normal and low vision | Arditi & Cho, *Vision Research* 47(19) | 2007 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788 | All-caps evidence is size-dependent | Peer-reviewed (R) |
| 22 | Usability Testing of Inline Form Validation | Baymard Institute | 2024-01 | https://baymard.com/blog/inline-form-validation | Inline validation done right | Usability research (R) |
| 23 | Web Content Accessibility Guidelines (WCAG) 2.2 | W3C | 2023-10-05 (updated 2024-12-12) | https://www.w3.org/TR/WCAG22/ | Normative SC text | Standard (R/normative) |
| 24 | Understanding SC 2.1.4 Character Key Shortcuts | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html | Single-key shortcuts: off, remap or focus-only | Standard guidance |
| 25 | Understanding SC 2.4.11 Focus Not Obscured (Minimum) | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | Sticky overlays; F110 | Standard guidance |
| 26 | Understanding SC 2.5.8 Target Size (Minimum) | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | 24x24 CSS px and exceptions | Standard guidance |
| 27 | Understanding SC 2.2.2 Pause, Stop, Hide | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | >5 s motion; auto-updating | Standard guidance |
| 28 | Understanding SC 2.3.3 Animation from Interactions | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | Disabling interaction motion (AAA) | Standard guidance |
| 29 | Understanding SC 1.4.12 Text Spacing | W3C WAI | Undated | https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html | Spacing override values | Standard guidance |
| 30 | prefers-reduced-motion | MDN Web Docs | Modified 2026-06-10 | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | Reduced-motion implementation; vestibular note | Technical documentation (C) |
| 31 | Understand the JavaScript SEO basics | Google Search Central | Undated (living doc) | https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics | Render queue; SSR advice; links; soft 404s | Official documentation (C) |
| 32 | How rendering affects SEO: takeaways from Google's Martin Splitt | Search Engine Journal | Undated | https://www.searchenginejournal.com/how-rendering-affects-seo-takeaways-from-googles-martin-splitt/537023/ | CSR over-use risk | Secondary report of official view (C) |
| 33 | How to Build the Best GitHub Profile for Your Job Search | Boot.dev | Undated | https://blog.boot.dev/jobs/build-github-profile | README purpose, pinned repos | Practitioner (P) |
| 34 | Software Engineer Resume: interview with Gergely Orosz | Coding Sans | Undated | https://alpha.codingsans.com/blog/software-engineer-resume | Impact over internal names | Practitioner (P) |
| 35 | Open Graph + React SEO: why your React app looks broken on Twitter | dev.to | Undated | https://dev.to/mitudas/open-graph-react-seo-why-react-app-looks-broken-on-twitter-and-how-to-fix-it-34o | Social scrapers don't run JavaScript | Practitioner (P) |
| 36 | What Employers Want (NACE Job Outlook figures) | Iowa State University career services | Undated | https://careers.las.iastate.edu/career-resources/what-employers-want/ | Secondary table: problem-solving 88.3%, teamwork 81.0% | Secondary summary of survey |
