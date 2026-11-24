# Official-docs research: portfolio + admin dashboard (Next.js 16 / Vercel / Firestore)

Researched 2026-11-14 from current official docs. Quotes are short extracts taken from the fetched pages. A few were pulled out by a summarizing fetcher, so wording can differ slightly from the page. Anything not confirmed on an official page is marked **UNVERIFIED**.

---

## 1. WCAG 2.2 success criteria

**2.2.2 Pause, Stop, Hide (A)**, https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- Moving, blinking or scrolling content: "For any moving, blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it unless … essential".
- Auto-updating content: "starts automatically and (2) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it or to control the frequency of the update".
- Note 2: "all content on the web page (whether it is used to meet other success criteria or not) must meet this success criterion."
- Implication: any ambient loop (CRT flicker, marquee, ticker, animated background) that runs for more than 5 s alongside other content needs a visible pause or stop control. Honouring `prefers-reduced-motion` alone does not meet this criterion, because the control has to be in the page.

**2.3.1 Three Flashes or Below Threshold (A)**, https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- "Web pages do not contain anything that flashes more than three times in any one second period, or the flash is below the general flash and red flash thresholds."
- "A general flash is defined as a pair of opposing changes in relative luminance of 10% or more"; red flash is "any pair of opposing transitions involving a saturated red".
- Area rule of thumb: a "341 x 256 pixel rectangle anywhere on the displayed screen area when the content is viewed at 1024 x 768 pixels" stands in for the 10-degree visual field (0.006 steradians).
- Implication: CRT flicker or glitch effects must stay at 3 Hz or less, or use luminance changes under 10%, or stay smaller than that area. No saturated-red flashing.

**2.3.3 Animation from Interactions (AAA)**, https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- "Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed."
- Intent: "Vestibular (inner ear) disorder reactions include dizziness, nausea and headaches." "Another animation that is often non-essential is parallax scrolling." Techniques C39 and SCR40 use `prefers-reduced-motion`.

**2.1.4 Character Key Shortcuts (A)**, https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html
- Any single-character shortcut needs at least one of the following:
  - "A mechanism is available to turn the shortcut off"
  - "…to remap the shortcut to include one or more non-printable keyboard keys (e.g., Ctrl, Alt)"
  - "The keyboard shortcut for a user interface component is only active when that component has focus."
- Implication: a command palette opened with `/` or `?` breaks this criterion unless there is an off switch. Ctrl/Cmd+K is safe.

**2.4.11 Focus Not Obscured (Minimum) (AA, new in 2.2)**, https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- "When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content."
- Sticky headers, footers and cookie banners are the typical failures. Partial overlap passes at AA. Technique C43 uses `scroll-padding`. A properly built modal dialog passes because it takes focus.

**2.5.8 Target Size (Minimum) (AA, new in 2.2)**, https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- "The size of the target for pointer inputs is at least 24 by 24 CSS pixels, except when:"
  - Spacing: a 24 px circle centred on each undersized target does not intersect another target or another target's circle.
  - Equivalent: the function is available through another control that meets the criterion.
  - Inline: the target sits in a sentence.
  - User agent control: the browser sets the size and the author has not changed it.
  - Essential: the presentation is essential or legally required.

**1.4.10 Reflow (AA)**, https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- "without requiring scrolling in two dimensions" for "Vertical scrolling content at a width equivalent to 320 CSS pixels" and "Horizontal scrolling content at a height equivalent to 256 CSS pixels".
- Exception: "parts of the content which require two-dimensional layout for usage or meaning". Data tables can qualify; admin tables need a strategy for narrow screens.

**1.4.12 Text Spacing (AA)**, https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
- No loss of content when the user sets all four of these: line height "at least 1.5 times the font size", paragraph spacing "at least 2 times", letter spacing "at least 0.12 times", word spacing "at least 0.16 times".
- Implication: avoid fixed-height text boxes on CRT-style panels.

**4.1.3 Status Messages (AA)**, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- "status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus."
- Techniques: `role="status"` (ARIA22) for success or results, `role="alert"` (ARIA19) for errors and warnings, `role="log"` (ARIA23) for sequential progress. Overusing `alert` or `aria-live="assertive"` counts as a failure.
- Implication: admin toasts such as "Saved" and "Sync done" use `role="status"`. Sync logs use `role="log"`.

---

## 2. Reduced motion and animation performance

- MDN `prefers-reduced-motion`, https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
  - Detects whether the user has "enabled a setting on their device to minimize the amount of non-essential motion". The values are `no-preference` and `reduce`, and `@media (prefers-reduced-motion)` is the same as `: reduce`.
  - "Animations such as scaling or panning large objects can be vestibular motion triggers."
- MDN `matchMedia`, https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
  - Returns a `MediaQueryList`. Read `.matches` for a one-off check, or "watch for the `change` event" to follow changes, using `mql.addEventListener('change', …)` with `'(prefers-reduced-motion: reduce)'`.
  - The page has no reduced-motion example; the pattern above is standard usage.
- web.dev animations guide, https://web.dev/articles/animations-guide
  - "Where possible, restrict animations to opacity and transform to keep animations on the compositing stage of the rendering path."
  - "Avoid any property that triggers layout or paint unless it's absolutely necessary."
- web.dev on compositor layers, https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count
  - "only two properties … `transform`s and `opacity`."
  - "every layer you create requires memory and management, and that's not free."
- MDN `will-change`, https://developer.mozilla.org/en-US/docs/Web/CSS/will-change
  - "Use the `will-change` property as a last resort … Don't use it to anticipate performance problems."
  - "Don't apply `will-change` to too many elements."
  - Turn it on and off from script. MDN's own sample uses `animationEnd`, but the real event name is `animationend` (lowercase), so the sample as written never fires.
- MDN animation performance, https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate
  - Geometry properties trigger "style recalculation, layout, repaint". Properties in their own layer, such as `transform` and `opacity`, are "handled in composition". At 60 fps there is a 16.7 ms frame budget.
- Cost of filters:
  - web.dev, https://web.dev/articles/simplify-paint-complexity-and-reduce-paint-areas: "anything that involves a blur (like a shadow, for example) is going to take longer to paint than, say, drawing a red box."
  - Chrome blog, https://developer.chrome.com/blog/animated-blur: "Animating a blur is not really an option as it is very slow."
  - MDN's CSS performance page (https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS) reportedly lists `filter` among the cheap properties to animate. Seen only in a search summary, **UNVERIFIED**.
  - No official source was found on the cost of SVG `feTurbulence` or `feDisplacementMap` filters. **UNVERIFIED**, but they are generally treated as paint-heavy.
- Implication: build CRT scanlines and glow from static layers plus opacity and transform. Do not animate `filter: blur()`, `box-shadow` or SVG filters. Gate all motion behind `motion-safe:` (section 11) and offer an in-page pause toggle (2.2.2).

---

## 3. ARIA patterns: dialog, disclosure nav, combobox command palette, skip link

- APG Dialog (Modal), https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
  - Tab and Shift+Tab wrap within the dialog. Escape "Closes the dialog."
  - "When a dialog opens, focus moves to an element contained in the dialog." For destructive actions, focus the least destructive option.
  - "When a dialog closes, focus returns to the element that invoked the dialog."
  - Use `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` pointing to the visible title.
- MDN `<dialog>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
  - With `showModal()`, the browser makes the rest of the page inert: "this behavior is provided by the browser".
  - The dialog goes to the top layer, Escape dismisses it, and it can be styled with `::backdrop`.
  - "The `tabindex` attribute must not be used on the `<dialog>` element." Use `autofocus` on the intended first control.
  - `closedby="any|closerequest|none"` defaults to `closerequest` for modal dialogs.
  - Implication: native `<dialog>` with `showModal()` covers most of the APG modal rules. Returning focus to the opener is still your job if the opener is re-rendered.
- APG Disclosure Navigation, https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
  - It "does not use the WAI-ARIA menu role" for site navigation. The button carries `aria-expanded` and `aria-controls`, and the current link carries `aria-current="page"`.
  - Escape closes the open dropdown and returns focus to its button. Arrow keys are optional.
- APG Combobox (command palette), https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
  - The input has `role="combobox"`, `aria-controls` pointing to the popup, and `aria-expanded`. The popup is a `listbox`.
  - "When a descendant of a listbox … is focused, DOM focus remains on the combobox", using `aria-activedescendant`. The chosen option has `aria-selected="true"`.
  - Down Arrow moves into the popup, Enter accepts, Escape "Dismisses the popup".
- WebAIM skip links, https://webaim.org/techniques/skipnav/
  - Make it one of the first focusable items. It should "become prominently visible when it is focused".
  - Do not hide it with `display:none`, which removes it from keyboard navigation.
  - It must "properly set focus to the main content area".

---

## 4. Next.js 16

- **`proxy.ts`**, https://nextjs.org/docs/app/api-reference/file-conventions/proxy
  - "The `middleware` file convention is deprecated and has been renamed to `proxy`."
  - Codemod: `npx @next/codemod@canary middleware-to-proxy .`
  - Version table, v16.0.0: "Middleware is deprecated and renamed to Proxy. Proxy defaults to the Node.js runtime". "The `runtime` config option is not available in Proxy files."
  - Matcher: "Without a `matcher`, Proxy runs on **every request**, including static files". Use negative lookahead such as `'/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'`. Matchers must be constants. `has`/`missing` work on header, query and cookie.
  - Warning: "Server Functions … are handled as POST requests to the route where they are used, so a Proxy matcher that excludes a path will also skip Server Function calls on that path … Always verify authentication and authorization inside each Server Function rather than relying on Proxy alone."
  - Even if `_next/data` is excluded from the matcher, "proxy will still be invoked for `_next/data` routes".
- **Authentication guide**, https://nextjs.org/docs/app/guides/authentication
  - "for increased security and simplicity, we recommend using an authentication library."
  - Two session types: stateless and database. Database sessions are "more secure" and support "log out of all devices".
  - Proxy is for optimistic checks only: "it's important to only read the session from the cookie (optimistic checks), and avoid database checks". "While Proxy can be useful for initial checks, it should not be your only line of defense … The majority of security checks should be performed as close as possible to your data source".
  - Data Access Layer: a `verifySession()` wrapped in React `cache`. "React's `cache` deduplicates within a React render pass. Server Actions and Route Handlers are not part of a render pass".
  - Layouts: "be cautious when doing checks in Layouts as these don't re-render on navigation". "A layout also does not control whether the rest of the route renders".
  - "Treat Server Actions … [and] Route Handlers with the same security considerations as public-facing API endpoints."
  - The guide's own example is jose HS256 in a cookie with `httpOnly`, `secure`, `sameSite`, `expires` and `path`.
- **Data security**, https://nextjs.org/docs/app/guides/data-security
  - Server Actions are "reachable via a direct POST request".
  - CSRF defences: "only this HTTP method [POST] is allowed to invoke them". Next.js also compares "the Origin header to the Host header (or `X-Forwarded-Host`). If these don't match, the request will be aborted."
  - `experimental.serverActions.allowedOrigins` is for proxies and multi-zones.
  - Closures are encrypted, but "We don't recommend relying on encryption alone". Action IDs are cached for "a maximum of 14 days".
  - Return only the fields the UI needs, the DTO pattern: "Only return what the UI needs, not raw database records."
  - Use `import 'server-only'`. Taint APIs come via `experimental.taint`.
  - Audit list: "`proxy.ts` and `route.ts`: Have a lot of power."
- **Redirects**, https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
  - `{ source, destination, permanent }`: permanent uses 308, temporary uses 307.
  - `has`/`missing` with `type: 'host'` allows redirects based on the host, for example sending `/admin` on the public host elsewhere.
  - Order: headers, then redirects, then Proxy (from the proxy page).
- **Metadata**
  - `generateMetadata`, https://nextjs.org/docs/app/api-reference/functions/generate-metadata. Details not fetched this session (**UNVERIFIED**, no claims made).
  - `opengraph-image`, https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image
    - Either a static file or code using `ImageResponse` from `next/og`, exporting `alt`, `size` and `contentType`.
    - Generated images "are statically optimized … unless they use Request-time APIs". In v16, `params` is a Promise.
- **sitemap.ts**, https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
  - Returns `MetadataRoute.Sitemap` with `url`, `lastModified`, `changeFrequency` and `priority`. It is cached by default.
  - In v16, `generateSitemaps` receives `id` as a Promise.
- **robots.ts**, https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
  - Returns `MetadataRoute.Robots` with `rules {userAgent, allow, disallow}`, `sitemap` and `host`. v16.3 adds `other`.
  - Disallowing `/admin` hides it from crawlers but is not access control.
- **Multi-Zones**, https://nextjs.org/docs/app/guides/multi-zones
  - "separate a large application on a domain into smaller Next.js applications that each serve a set of paths".
  - Each non-default zone sets an `assetPrefix`. Route to zones with `rewrites`.
  - Moving between zones is a "hard navigation". Use `<a>`, not `<Link>`.
  - Zones "can live in any repository", and Server Actions need `allowedOrigins`.
  - Implication: this is for one domain with path splits, such as `/admin`. A separate host like `admin.example.com` does not need Multi-Zones; it is just a second project and domain.
- **Caching in Next 16**
  - `use cache`, https://nextjs.org/docs/app/api-reference/directives/use-cache: v16.0.0 "`"use cache"` stabilized and is enabled with the Cache Components feature", via `cacheComponents: true`. No `cookies()`/`headers()` inside. On serverless, runtime in-memory entries "typically don't persist across requests".
  - `unstable_cache`, https://nextjs.org/docs/app/api-reference/functions/unstable_cache: "For most use cases, `use cache` replaces this API in Next.js 16 … Continue using `unstable_cache` for non-`fetch` data that must persist across deployments."
  - `revalidateTag`, https://nextjs.org/docs/app/api-reference/functions/revalidateTag
    - The signature is now `revalidateTag(tag, profile)`. "The single-argument form `revalidateTag(tag)` is deprecated."
    - Use `'max'` for stale-while-revalidate. In webhook or cron Route Handlers, use `revalidateTag(tag, { expire: 0 })`.
  - `updateTag`, https://nextjs.org/docs/app/api-reference/functions/updateTag: it "can **only** be called from within Server Actions" and gives read-your-own-writes.
  - Implication: the GitHub sync route handler should call `revalidateTag('github', { expire: 0 })` (or `'max'`). Admin edits made through Server Actions should call `updateTag`.
- **CSP**, https://nextjs.org/docs/app/guides/content-security-policy
  - The nonce is generated in `proxy.ts`. "you **must use dynamic rendering to add nonces**".
  - With nonces, "Static optimization and Incremental Static Regeneration (ISR) are disabled" and "Partial Prerendering (PPR) is incompatible".
  - Dev needs `'unsafe-eval'`.
  - Alternatives:
    - a static CSP in `next.config` `headers()` with `'unsafe-inline'`;
    - experimental SRI (`experimental.sri`), which keeps pages static.
  - Implication: either put a strict nonce CSP on the admin only (it is dynamic anyway) and a static CSP on the public site, or use SRI.

---

## 5. Vercel

- **Custom domains**, https://vercel.com/docs/domains/working-with-domains/add-a-domain
  - Apex domains "configure it with an **A** record". Subdomains "configure it with a **CNAME** record. Each project has a unique CNAME record e.g. `d1d4fc829fe7bc7c.vercel-dns-017.com`".
  - Either can also use the Nameservers method.
  - Wildcards need Vercel nameservers or `_acme-challenge` delegation.
  - "Hobby teams have a limit of 50 custom domains per project."
  - `admin.example.com` can be added to a separate project, or to the same project, with only a CNAME at the registrar.
- **`*.vercel.app`**
  - https://vercel.com/docs/domains/working-with-domains: "Deployment URLs with the domain `.vercel.app` are allocated on a first-come, first-served basis and cannot be reserved."
  - URL formats come from https://vercel.com/docs/deployments/generated-urls: `<project>-<hash>-<scope>.vercel.app`, `<project>-git-<branch>-<scope>.vercel.app` and `<project>-<scope>.vercel.app`.
  - No official doc says you can create nested subdomains such as `admin.<project>.vercel.app`. A community post says you cannot (**UNVERIFIED**, not official).
  - Practical consequence: without a custom domain, an admin project would get its own flat name, for example `<admin-project>.vercel.app`. That name is a different site from the public one (section 7).
- **Multiple projects from one repo**, https://vercel.com/docs/monorepos
  - "You'll create a new project for each directory in your monorepo", each with its own **Root Directory**.
  - Unaffected projects are skipped automatically. This works on GitHub with npm, yarn, pnpm or Bun workspaces, and skipped builds "does **not** occupy concurrent build slots".
  - The fallback is the **Ignored Build Step**, https://vercel.com/docs/project-configuration/project-settings:
    - "If the command exits with code `1`, the build continues … code `0`, the build is immediately aborted".
    - A preset exists: "Only build if there are changes in a folder".
    - Canceled builds still count toward quotas.
- **Deployment Protection**, https://vercel.com/docs/deployment-protection
  - Vercel Authentication: "available on all plans", https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication.
  - Password Protection: "Available on Pro for $20 per month per protected project … **Not available on Hobby**".
  - Trusted IPs: "Available on the Enterprise plan".
  - Passport: Enterprise.
  - Standard Protection "is available on all plans" and "protects all domains except production domains". This is the default recommendation.
  - **All Deployments** "is available on all plans" and protects production too, including generated `*.vercel.app` URLs.
  - "Vercel Authentication for All Deployments … do[es] not require a paid add-on."
  - Generated URLs are "publicly accessible by default", https://vercel.com/docs/deployments/generated-urls.
  - Implication: on Hobby, a **separate admin project** with All Deployments plus Vercel Authentication puts a free Vercel login wall in front of the app's own login. Only Vercel users with project access get through, and Hobby allows one external user. This sits on top of, not instead of, the app's own login.
  - Caveat: Protection Bypass for Automation or Shareable Links weaken it, and a cron or webhook hitting a protected project needs a bypass. Keep the cron target on the public project.
- **Environment variables**, https://vercel.com/docs/environment-variables
  - The environments are Production, Preview, Development and custom. Preview variables can be scoped per branch.
  - "Any change you make to environment variables are not applied to previous deployments".
  - 64 KB total per deployment.
  - Config vs Secret, https://vercel.com/docs/environment-variables/sensitive-environment-variables:
    - "**Secret** values are write-only after saving."
    - "Secrets are allowed in Development. This reverses the earlier rule."
    - A team policy, "Separate Production Secret Values", forces production secrets to differ from other environments.
  - Implication: store `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `CRON_SECRET` and the Firebase service-account key as Secrets, with **different production values**. Previews otherwise share the same admin credentials.
- **Cron Jobs**, https://vercel.com/docs/cron-jobs/manage-cron-jobs (now under "Schedules"; Cron Jobs is labelled "a legacy feature and will be migrated to Schedules")
  - "The value of the variable will be automatically sent as an `Authorization` header". "The `authorization` header will have the `Bearer` prefix". The check is `authHeader !== \`Bearer ${cronSecret}\``. Recommended "random string of at least 16 characters".
  - Crons run only on production. "Vercel will not retry an invocation if a cron job fails."
  - Delivery is "best effort" and may duplicate, so "Design your operations to be **idempotent**".
  - "Cron jobs do not follow redirects", so watch `trailingSlash`.
  - The `x-vercel-cron-schedule` header is sent.
  - WAF rules can block crons.
- **Hobby cron limits**, https://vercel.com/docs/cron-jobs/usage-and-pricing
  - 100 cron jobs per project, "Once per day", and "Per-hour (±59 min)" precision.
  - "Expressions that run more frequently will fail deployment."
  - This is why an external cron is used for anything more frequent.
- **WAF**
  - Custom rules, https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules: "available on all plans". Actions are log, deny, challenge, bypass and redirect. The `vercel.json` form supports only challenge and deny. Persistent actions are Pro and Enterprise only.
  - Rate limiting, https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting: "available on all plans".
    - Hobby gets 1 rule per project, fixed window from 10 s to 10 min, keys IP or JA4, 1,000,000 allowed requests.
    - "Hobby projects can have one WAF Rate Limiting rule within their total of 3 custom firewall rules."
    - "Rate limit counters are tracked on a per-region basis".
  - Implication: on Hobby, spend the single rate-limit rule on `POST /admin/login` (or the login Server Action path), plus one deny or challenge rule. Exclude cron and sync paths from challenge rules.

---

## 6. OWASP and NIST

- **Session Management**, https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - `__Host-` prefix: "must be set with `Secure`, must not have a `Domain` attribute, and must use `Path=/`".
  - HttpOnly "is mandatory". "Session cookies must explicitly set `SameSite=Strict` (preferred) or `SameSite=Lax`."
  - "the `Domain` attribute should not be set".
  - "The session ID must be renewed or regenerated … after any privilege level change", which includes login.
  - Idle timeout: "2-5 minutes for high-value applications and 15-30 minutes for low risk". Absolute timeout: "between 4 and 8 hours".
  - "Session timeout management and expiration must be enforced server-side."
  - Logout: "must invalidate the session at least on server side."
- **Authentication**, https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  - Generic error: "Login failed; Invalid user ID or password."
  - "MFA is by far the best defense against the majority of password-related attacks".
  - Throttling and lockout: "The counter of failed logins should be associated with the account itself, rather than the source IP address".
  - Ask for current credentials before sensitive changes.
  - Use a constant-time flow so that the code "will go through the same process no matter what the user or the password is". In practice, run bcrypt even when the username is wrong.
- **CSRF**, https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
  - "SameSite is useful as a defense-in-depth control but it does not replace a proper CSRF defense".
  - Fetch Metadata: "Sec-Fetch-Site is the most useful Fetch Metadata header … Treat cross-site as untrusted for state-changing actions."
  - Origin check: "If the Origin header is present, verify that its value matches the target origin"; "Missing headers and Origin: null are not evidence of a same-origin request."
  - Subdomains amplify the risk: "an attacker may still try to inject or overwrite otherwise secured cookies" (cookie tossing). `__Host-` "Cannot be (over)written from another subdomain".
  - "Do not use GET requests for state changing operations."
- **JWT**, https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html (the Java-specific URL now returns 404)
  - "the consumer of the token might want to maintain a JWT denylist … based on the `jti` and `iss` claims"; "Token reuse can be mitigated by using short expiration time".
  - "Make sure that `"alg":"none"` is not accepted"; "The secret must have at least 160 bits of entropy."
  - Per the search summary of the same sheet, a denylist "makes sessions less stateless", which undercuts the reason for using JWTs. The point is consistent with the sheet but the wording was not fetched verbatim.
  - Implication: a stateless HS256 cookie cannot be revoked before `exp` without a server-side store.
- **REST Security**, https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
  - JWT claims: "require and validate `iss`, `aud`, and `exp` by default"; the verifier "must not rely on the information of the JWT header to select the verification algorithm".
  - Methods: "Reject all requests not matching the allowlist with … `405`".
  - Errors: "Respond with generic error messages".
  - Headers: `frame-ancestors 'none'`.
- **Mass Assignment**, https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html
  - "Explicitly allow-list fields when binding to an object".
  - "create Data Transfer Objects and avoid binding input directly to domain objects."
  - In practice, use zod `.strict()` on every admin write.
- **File Upload**, https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
  - "List allowed extensions"; "don't trust the Content-Type header".
  - "Change the filename to something generated by the application".
  - Set size limits, and "store them outside of the webroot" or on a different server.
  - Magic-byte checks are not enough on their own. Re-encode images.
  - SVG is not covered on the page (**UNVERIFIED** guidance). Treat SVG as active content.
- **Logging**, https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - Exclude "Session identification values … Access tokens … Authentication passwords … Encryption keys … PII".
  - Log "Authentication successes and failures", "Authorization (access control) failures" and "Input validation failures".
- **NIST SP 800-63B-4**, https://pages.nist.gov/800-63-4/sp800-63b.html
  - AAL2 reauthentication "SHOULD be no more than 24 hours", with an inactivity timeout "no more than 1 hour".
  - AAL3: the overall limit is "no more than 12 hours" and inactivity is "no more than 15 minutes".
  - "Verifiers SHALL offer at least one phishing-resistant authentication option at AAL2"; "AAL3 … requires a phishing-resistant authenticator".
  - Syncable passkeys are permitted at AAL2 and "SHALL NOT be used at AAL3".
  - Single-factor passwords need at least 15 characters, no composition rules, and a blocklist check.
  - Implication: a password-only admin is AAL1. Adding a passkey gets to AAL2-class phishing resistance.

---

## 7. Cookies across subdomains; SameSite "site"; vercel.app on the PSL

- MDN Set-Cookie, https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
  - Domain: "If omitted, the cookie is returned only to the host that sent it (i.e., it becomes a "host-only cookie")"; "Setting the domain makes the cookie available to that domain and all its subdomains."
  - `__Host-`: must be Secure, have no Domain, and use Path `/`.
  - SameSite Strict: "Send the cookie only for requests originating from the same site".
- MDN "Site", https://developer.mozilla.org/en-US/docs/Glossary/Site
  - "a site is determined by the *registrable domain* … an entry in the Public Suffix List plus the portion of the domain name just before it." The scheme counts in some contexts.
- **Public Suffix List**, https://publicsuffix.org/list/public_suffix_list.dat. Downloaded and grepped on 2026-11-14; private section:
  ```
  // Vercel, Inc : https://vercel.com/
  vercel.app
  v0.build
  vercel.dev
  vusercontent.net
  tmp.now
  vercel.run
  now.sh
  ```
- Implications:
  - `a.vercel.app` and `b.vercel.app` are **different sites**. SameSite=Strict cookies are not sent between them, and neither can set a `Domain=vercel.app` cookie, because browsers reject cookies scoped to a public suffix (standard browser behaviour).
  - On `example.com` with `admin.example.com`, both hosts are the **same site**. SameSite then gives no protection between them, and a compromised or taken-over sibling subdomain can toss cookies.
  - So name the admin cookie `__Host-admin_session`, host-only with no Domain, so the public host cannot read or overwrite it. Do not rely on SameSite alone.
  - Add Origin and `Sec-Fetch-Site` checks. Expect `same-origin` on admin mutations: `same-site` would include sibling subdomains.

---

## 8. GitHub

- **Webhook signatures**, https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries
  - The header is `X-Hub-Signature-256`, an "HMAC hex digest" using SHA-256 and your secret, and it "always starts with `sha256=`".
  - Compare with `crypto.timingSafeEqual`, never "a plain `==` operator". `X-Hub-Signature` (SHA-1) is "only included for legacy purposes".
  - Compute the HMAC over the **raw body**. In a Route Handler, read `await req.text()` before parsing JSON, and check the lengths are equal before `timingSafeEqual`, which throws on unequal lengths.
- **Actions OIDC**
  - Concepts, https://docs.github.com/en/actions/concepts/security/openid-connect
    - `iss` is `https://token.actions.githubusercontent.com`.
    - Claims include `aud`, `sub` (for example `repo:octo-org/octo-repo:environment:prod`), `repository`, `repository_owner`, `repository_id`, `workflow`, `ref`, `event_name`, `job_workflow_ref`, `exp` and `iat`.
    - "Repositories created after July 15, 2026 use an immutable default subject format".
  - Reference, https://docs.github.com/en/actions/reference/security/oidc
    - "Without `id-token: write`, the OIDC JWT ID token cannot be requested."
    - Custom audience via `core.getIDToken(audience)` or `$ACTIONS_ID_TOKEN_REQUEST_URL&audience=…`.
    - Discovery is at `https://token.actions.githubusercontent.com/.well-known/openid-configuration`.
  - JWKS path: the docs only name the discovery document. The usual `jwks_uri` is `…/.well-known/jwks` (**UNVERIFIED**, read it from the discovery doc). Token lifetime is not stated (**UNVERIFIED**).
  - Feasibility: a Next.js Route Handler can verify with jose's `createRemoteJWKSet` plus `jwtVerify`, pinning:
    - `issuer`;
    - `audience` to a custom value;
    - `algorithms: ['RS256']` (RS256 not confirmed on the page; **UNVERIFIED**);
    - `repository_id` or `repository`, `ref: refs/heads/main`, `workflow` or `job_workflow_ref`, and `event_name`.

    No shared secret is needed.
- **Scheduled workflows**, https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
  - "can be delayed during periods of high loads"; "High load times include the start of every hour"; "some queued jobs may be dropped".
  - Schedules run on the default branch. The minimum interval is 5 minutes.
  - "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days."
  - Pick an off-minute such as `17 */6 * * *`, and keep the sync idempotent.
- **Fine-grained PATs**, https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
  - "Tokens always include read-only access to all public repositories on GitHub". "choose the minimal repository access".
  - "highly recommend adding an expiration". "GitHub recommends that you use fine-grained personal access tokens instead of personal access tokens (classic)". "for long-lived integrations, you should use a GitHub App."
  - Implication: for a sync that only reads public repos, a fine-grained PAT set to "Public repositories" with no extra permissions is the least-privilege option. Its main benefit is a higher rate limit.

---

## 9. Passkeys/WebAuthn, TOTP, and auth library status

- **SimpleWebAuthn server**, https://simplewebauthn.dev/docs/packages/server
  - Flow: `generateRegistrationOptions` then `verifyRegistrationResponse`, and `generateAuthenticationOptions` then `verifyAuthenticationResponse`.
  - Store the challenge on the server and pass `expectedOrigin` and `expectedRPID` (arrays allowed).
  - Persist the credential `id`, `publicKey` and `counter`. "The counter on subsequent authentications should only ever increment".
- **rp.id**, MDN https://developer.mozilla.org/en-US/docs/Web/API/PublicKeyCredentialCreationOptions
  - "The `id` needs to equal the origin's effective domain, or a domain suffix thereof." It defaults to the document origin.
  - Implication: a passkey registered on `<project>.vercel.app` cannot move to a custom domain later. Since `vercel.app` is a public suffix, the RP ID would have to be the full host (behaviour with public suffixes is **UNVERIFIED** in the docs, but expected). Register passkeys after the final admin hostname is decided, or plan to re-enrol.
- **TOTP (RFC 6238)**, https://www.rfc-editor.org/rfc/rfc6238
  - "T = (Current Unix time - T0) / X", "default value X = 30 seconds". HMAC-SHA-1 is the default and SHA-256 or SHA-512 are allowed.
  - "at most one time step is allowed as the network delay".
  - "The verifier MUST NOT accept the second attempt of the OTP after the successful validation", so you need server state (the last used step).
- **Library status**
  - Lucia, https://lucia-auth.com/: "Lucia was deprecated in March 2025". The site points to learning material instead.
  - Auth.js, https://better-auth.com/blog/authjs-joins-better-auth (22 Sep 2025): "Auth.js … is now being maintained and overseen by Better Auth team"; "we'll keep addressing security patches"; "we strongly recommend new projects to start with Better Auth."
  - Better Auth passkey plugin, https://www.better-auth.com/docs/plugins/passkey: "powered by SimpleWebAuthn". Better Auth needs a database adapter; Firestore adapter availability is **UNVERIFIED**.
  - Reports that Better Auth joined Vercel come from secondary sources only (**UNVERIFIED**).
  - Next.js lists Better Auth, NextAuth.js, Clerk and others as auth libraries, and iron-session and jose as session libraries, https://nextjs.org/docs/app/guides/authentication.
- **Comparison for one admin user**
  - Keep custom jose and add a server-side session store:
    - Add a Firestore `adminSessions/{sid}` doc with `createdAt`, `lastSeenAt`, `expiresAt` (TTL) and `revoked`.
    - The cookie carries only a signed `sid` plus `jti`, and the DAL checks the doc on each admin request.
    - This adds revocation, idle and absolute timeouts, and "log out everywhere".
    - Add SimpleWebAuthn passkeys, with TOTP as a fallback. That is roughly 300 to 600 lines of code you own, and it fits Admin-SDK-only Firestore.
  - Adopt Better Auth: it ships the pieces (sessions, rate limit, 2FA, passkeys), but adds a dependency, a database adapter, and many unused features for one user.
  - Both are consistent with the Next.js docs. Whichever is chosen, the DAL must verify the session on every request.

---

## 10. Firebase

- **Security rules**, https://firebase.google.com/docs/firestore/security/get-started and https://firebase.google.com/docs/firestore/security/insecure-rules
  - "The server client libraries bypass all Cloud Firestore Security Rules", so set up IAM.
  - Closed access: "allow read, write: if false;"; "The Firebase Admin SDKs and Cloud Functions can still access your database. Use these rules when you intend to use Cloud Firestore as a server-only backend in conjunction with the Firebase Admin SDK."
  - Implication: deploy deny-all rules, and treat the service-account key as the crown jewel (Vercel Secret, production-only value).
- **TTL**, https://firebase.google.com/docs/firestore/ttl
  - The TTL field must be a `Date and time` value. "Data is typically deleted within 24 hours after its expiration date."
  - "Expired documents continue to appear in queries … until the TTL process actually deletes them". So the session check must compare `expiresAt` itself.
  - One TTL field per collection group. TTL deletes are billed as deletes.
  - Use it for expiring session docs, login-throttle counters and WebAuthn challenges.
- **App Check**, https://firebase.google.com/docs/app-check
  - "A service protected by App Check only accepts requests accompanied by a current, valid App Check token". It targets client apps.
  - Enforcement applies to client requests, https://firebase.google.com/docs/app-check/enable-enforcement.
  - No official line was found that explicitly says Admin SDK traffic is exempt (**UNVERIFIED**), but there are no client SDK calls to protect.
  - Implication: App Check does not matter for an Admin-SDK-only design.

---

## 11. Tailwind v4

- **Fonts**, https://tailwindcss.com/docs/font-family and https://tailwindcss.com/docs/theme
  - "Use the `--font-*` theme variables": `@theme { --font-display: "Oswald", sans-serif; }` gives `font-display`. Defaults are `--font-sans`, `--font-serif` and `--font-mono`.
  - When a value references another variable, such as a next/font CSS variable, use `@theme inline { --font-sans: var(--font-inter); }`, which generates `font-family: var(--font-inter)`.
  - Theme variables must be "defined top-level and not nested under other selectors or media queries".
- **Motion variants**, https://tailwindcss.com/docs/hover-focus-and-other-states
  - `motion-reduce` maps to `@media (prefers-reduced-motion: reduce)` and `motion-safe` to `(prefers-reduced-motion: no-preference)`.
  - Examples: `animate-spin motion-reduce:hidden`, and `motion-safe:transition motion-safe:hover:-translate-x-0.5` to avoid undoing many styles.
  - An in-page pause toggle (needed for 2.2.2) needs its own class or data-attribute variant, because these variants only follow the OS setting. A `@custom-variant` approach is not covered on this page (**UNVERIFIED**).

---

## Decision-relevant conclusions

1. **Proxy is not the auth boundary.** Next 16 docs say to keep `proxy.ts` to optimistic cookie checks only. Every admin page, Route Handler and Server Action must call a `server-only` DAL `verifySession()`. Excluding a path from the matcher also silently drops proxy coverage for Server Actions on that path.
2. **Stateless HS256 alone falls short of OWASP session guidance.** There is no server-side revocation, no idle timeout and no forced logout. Add a Firestore session store with a cookie-held `sid`, `expiresAt` plus a TTL policy, and a DAL check against the stored doc.
   - Targets: idle 15–30 min (OWASP low-risk; NIST AAL2 allows up to 1 h) and absolute 4–8 h (OWASP).
   - Rotate the session on login and invalidate it on logout.
3. **Cookie hardening.** Rename the cookie to `__Host-…` with Secure, Path=/, no Domain and HttpOnly. Keep SameSite=Strict. Add an Origin and `Sec-Fetch-Site: same-origin` check on admin mutations; Server Actions already compare Origin to Host, so Route Handlers need it too.
4. **Hostname choice.**
   - Without a custom domain, a second Vercel project (such as `<admin>.vercel.app`) is a separate site from the public one, because `vercel.app` is on the PSL. That is good isolation.
   - With a custom domain, `admin.example.com` and `www.example.com` are the same site, so `__Host-` plus Origin checks matter more.
   - Multi-Zones is only needed for path-based splits on one host.
   - Decide the final admin hostname **before** enrolling passkeys, because the RP ID is bound to the domain.
5. **Free Vercel-level gate on Hobby.** A separate admin project set to "All Deployments" with Vercel Authentication (free on all plans) adds a Vercel-login wall in front of the admin. Password Protection and Trusted IPs are not options on Hobby. Keep cron and webhook endpoints on the public project, or they would need a bypass secret.
6. **Login brute force.**
   - Hobby has one WAF rate-limit rule per project (fixed window, IP key, 3 custom rules total). Use it on the login path.
   - Also keep an account-scoped failure counter in Firestore, since OWASP says the counter belongs to the account.
   - Return a generic error and run bcrypt even on unknown users.
7. **Phishing-resistant MFA is the main upgrade.**
   - NIST 800-63B-4 requires AAL2 verifiers to offer a phishing-resistant option.
   - SimpleWebAuthn passkeys, with TOTP as a recovery fallback (RFC 6238: ±1 step, single-use code), fit a custom stack. Better Auth bundles them if adopting a library is preferred.
   - Lucia is deprecated. Auth.js is in maintenance under Better Auth.
8. **GitHub sync endpoint.**
   - Prefer a GitHub Actions OIDC token verified with jose JWKS. Pin `iss`, a custom `aud`, `repository_id`, `ref` and `workflow`. This needs no shared secret.
   - Otherwise use the Vercel cron pattern, `Authorization: Bearer ${CRON_SECRET}` compared in constant time. Vercel's own sample uses `!==`, so swap in `timingSafeEqual`.
   - Make it idempotent: both GitHub schedules and Vercel crons can be delayed, dropped or duplicated. GitHub disables schedules in public repos after 60 days without activity. Hobby Vercel crons run at most daily, ±59 min.
   - After writing, call `revalidateTag(tag, { expire: 0 })`. The single-argument form is deprecated, and `updateTag` works only in Server Actions.
9. **Secrets hygiene.** Store all credentials as Vercel **Secret** variables with separate production values, so Preview deployments do not share the production admin login. Never log tokens, session IDs or passwords (OWASP Logging). Use a fine-grained PAT, public repos only, with an expiry.
10. **Firestore.** Deploy deny-all rules (`allow read, write: if false;`), because the Admin SDK bypasses them. App Check does not matter for this design. Do not trust TTL for timing, since deletion takes up to 24 h; always compare `expiresAt` in code.
11. **CSP.**
    - The admin is dynamic, so a strict nonce CSP via `proxy.ts` costs little there.
    - The public site stays static with a header CSP in `next.config` or experimental SRI.
    - Nonces would turn off static and ISR rendering site-wide if applied to every route.
12. **Accessibility for the retro or CRT look.**
    - Any ambient animation over 5 s needs an in-page pause (2.2.2), on top of honouring `prefers-reduced-motion` with Tailwind `motion-safe:` / `motion-reduce:`.
    - Flicker must stay at 3 flashes per second or less, or below the luminance and area thresholds (2.3.1).
    - Animate only `transform` and `opacity`. Do not animate blur or other filters.
    - Admin UI needs:
      - 24 px targets;
      - status toasts with `role="status"`;
      - native `<dialog>` with `showModal()`;
      - a combobox-pattern command palette on Ctrl/Cmd+K, not a bare letter key;
      - a skip link;
      - sticky bars that never fully cover the focused element (`scroll-padding`).
