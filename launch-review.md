# Pre-launch review: revamp-preview

*Nov 5, 2026. Reviewed the `revamp-preview` branch (6 commits on top of `main`) in code and in the browser at phone, 1180px and 1440px widths. Read this alongside handoff.md.*

## Status (Nov 5, later)
**Done, not yet committed:** all four launch blockers' code fixes, every design note, TA's repeated lines and height, TA no longer flashing to center on page changes, question box wording, name and headline on the first screen, contrast, keyboard focus rings, phone header, the technical-enablement page (now redirects to /for/enablement/), and the Worker's local port.

**Still open:**
- **Resume PDF.** `Taylor_Trujillo_Resume_General.pdf` still has the Gmail address and the github.io link. Update it, then add a download link.
- **Domain cutover order.** See blocker 4.
- **After launch:** card thumbnails, an About section, the content strategy spotlight, and the Worker.

## Launch blockers

Fix these before merging to `main`.

### 1. Case studies can go blank on short screens
Every case study body has the `fade-in` class, and it only appears once 12% of it is on screen at the same time. A long article can never reach 12% on a short screen, so the body stays invisible.

- **Seen:** "Designing an Academy people finish" at 812×375 (phone turned sideways). Scrolled the whole page and the body stayed blank. A laptop window that's been zoomed in or shortened will do the same.
- **Also:** without JavaScript, everything with `fade-in` stays invisible. There's a `<noscript>` fix for the home headline, but not for this.
- **Fix:** in `BaseLayout.astro`, change the observer to `threshold: 0` with `rootMargin: '0px 0px -10% 0px'`, so it triggers when the top edge shows up. Remove `fade-in` from the `<article>` itself, since a block that big doesn't need a fade. Add `<noscript><style>.fade-in{opacity:1;transform:none}</style></noscript>`, and skip the fade entirely when reduced motion is on. While in there, merge the two copies of the observer (the `DOMContentLoaded` one and the `astro:page-load` one). `page-load` already fires on the first load.

### 2. The docked TA covers content at common laptop widths
Only `.case-content` makes room for the dock. Everything else runs underneath it.

| Page (1440px wide) | What's hidden |
|---|---|
| Home | About 160px of the third column of Featured Projects |
| Resume | The right side of every role block (your screenshot) |
| Case study, top | The third result stat and the "See it live" links |
| Case study, charts | Wide figures are 1000px and centered on the old column, so they run under TA on the right. At 1180px they also start 80px off the left edge of the screen |
| /for/ pages | Same as home |

This is the cause of both "floating too close to the text" and "overlaps the resume." See the TA fix plan below.

### 3. No link preview, default favicon
- `BaseLayout.astro` has no `og:title`, `og:description`, `og:image`, `twitter:card` or canonical tags. Links pasted into LinkedIn, Slack, email or an applicant tracking system will show up bare. Recruiters will see that before they see the site.
- `favicon.svg` and `favicon.ico` are the default Astro logo. Plan below.

### 4. Domain cutover order (from handoff.md, step 1→2)
`base` is now `/`, so between the push and the DNS change, the old `tmtrujillo.github.io/portfolio/` address will load without CSS or images. To avoid a broken window:
1. Add the Cloudflare DNS records **before** merging. It's safe to do early.
2. Merge and push.
3. Set the custom domain in GitHub → Settings → Pages right away.

Note: this repo deploys with a GitHub Actions workflow, and GitHub ignores `public/CNAME` in that setup. The repo setting is what counts.

---

## Your design notes: cause and fix plan

### Favicon
- **Cause:** default Astro files in `public/`.
- **Plan:** a pixel "T" mark in highlighter yellow (`#f2c94c`) on an ink square (`#0f2a2e`). It matches the pixel squares on the card tags and TA's pixel name. Draw it as SVG `<rect>`s instead of a font, so it stays sharp at 16px. Ship `favicon.svg`, a 32px `favicon.ico`, a 180px `apple-touch-icon.png` and a 1200×630 `og-image.png` in the same style. Later, the tangerine bust from the sprite work can replace the "T."

### Featured card text: five sizes stacked
- **Cause:** `ProjectCard` stacks the tag (0.72rem mono), metric (2.4rem), metric label (0.92rem), title (1.12rem) and link (0.85rem). The title sits between two smaller lines, so it reads as a detached caption rather than the card's name.
- **Plan (recommended):** cut to three sizes plus the eyebrow:
  1. Tag (eyebrow, unchanged)
  2. **Title** at 1.2rem, moved up to say *what* this is
  3. Metric (2.25rem) with its label right under it at body size (0.95rem). They read as one unit.
  4. Link at the same 0.95rem as the label
- **Alternative:** if you want to keep results first (the Office Hours direction), leave the metric at the top but set the title and label at the same body size, separated by weight. This still gets you to three sizes.
- Use the same structure in `TA.astro` `renderCard()` (`.ta-card-*`) so the TA cards match.

### Link text and hover
- **Cause:** global `a` has no underline, and hover only shifts from `#025d6a` to `#013d46`, which is barely visible. In body text, links are only 1.2:1 against the surrounding text, which fails WCAG 1.4.1 (e.g. the links in the developer docs case study). In "See it live," the gray source name ("Academy") looks like part of the link.
- **Plan:**
  - Prose links (`.case-content a`, `.see-live a`): always underlined (1px, offset 3px, 40% opacity color). On hover: full-color 2px underline plus a light highlighter background. On focus: the yellow `:focus-visible` ring the TA already uses.
  - "See it live": make each link a small row: the source as a mono eyebrow (`ACADEMY`), then the title with ↗. Rename labels to say what's behind them: "Course: Embed a donation form," "Article: Donation page or embedded form?," "Help article: Install an embedded donation form." Right now the question-shaped label reads like it's asking the visitor something.
  - Cards: on hover, also underline "View case study," move the arrow, and darken the border to teal. Add a `:focus-visible` ring, since keyboard users currently get only the browser default on cards.

### Section dividers in case studies
- **Cause:** `.case-content h2 { border-top; padding-top: 2rem; }` in `global.css`.
- **Plan:** remove `border-top` and `padding-top`. Keep `margin-top: 3rem` so headings still separate sections. Remove the `h2:first-child` override, which is only there to cancel the border.

### TA: too close to and overlapping the text, overlapping the resume
- **Cause:** see blocker 2. The dock takes up 340px on the right, but only the case study text column makes room for it.
- **Plan:** reserve the dock's space across the whole site while TA is docked:
  - Add a `--ta-reserve: 368px` token (320px dock + 20px edge + 28px gap). Under `html.ta-docked` at ≥1100px, give every `.container` `margin-right: var(--ta-reserve)` and `margin-left: max(2rem, …)`. Home, resume and /for/ grids then shrink instead of running under TA. At 1440px everything still fits at full width.
  - Between 1100 and 1280px, drop the featured grid to two columns while docked.
  - Constrain case study figures while docked: `width: min(1000px, 100vw - var(--ta-reserve) - 4rem)`, positioned from the column's left edge, so they never go off screen.
  - Raise the auto-dock breakpoint from 1100 to 1200. Below that, TA rests as the "Ask TA" button.

### TA: box too tall, old context piling up
- **Cause:** every page change adds a permanent "bridge" line ("You're reading…", "Welcome back…") to the saved conversation, which keeps up to 30 messages. The dock can grow to 560px. Your screenshot shows three bridges and two repeated "In-app resource center" links.
- **Plan:**
  - Mark bridge messages (`kind: 'bridge'`) and remove older bridges before adding a new one. Only one "where you are" line ever shows.
  - Show only this page's messages by default, with an "Earlier conversation (N)" toggle above them. The track pick and any real questions stay in history.
  - Don't repeat the spotlight card in "Welcome back" if it's already the newest card in the log.
  - Lower the dock's `max-height` to `min(440px, 100vh - 8rem)`.
  - Small related bug: the conversation area overflows by 1px, so a scrollbar shows next to the very first message (seen on desktop and phone). Fix by rounding (e.g. `padding-bottom: 2px` on `.ta-log`) or only allowing scrolling once there's more than one message.

### Resume: hover on skills
- **Recommendation: remove it.** A hover that turns teal and lifts tells people "click me," and nothing happens. Also remove `.role-block:hover` (the shadow on every resume block) and `.approach-item:hover::after` on the technical enablement page, for the same reason.
- **Optional:** make the skills real links instead (e.g. "Appcues" → case studies tagged with it). Then a hover makes sense. The case study `skills` lists use different names from the resume, so this needs a mapping first.

### Foundation project tiles
- **Cause:** `.project-tile-title` is a `<span>`, so it inherits body `line-height: 1.7` (28.6px). The grid is `auto-fit, minmax(230px)`, which puts four tiles in a row at about 237px each. "Developer documentation" and "Docs-as-code help center" wrap to two lines while the others don't, so the teaser text starts at different heights.
- **Plan:** `line-height: 1.25` and `text-wrap: balance` on the title. Switch to a 2×2 grid (`repeat(2, minmax(0, 1fr))`, one column on phones), which is what the "Prepare TA" commit intended. Optionally use `grid-template-rows: subgrid` so titles and teasers line up across each row no matter what.

---

## Other issues found

### Should fix before launch
- **TA's question box admits it can't answer.** Until the Worker is live, every typed question gets "I'm still learning to answer those on my own." That's a weak first impression for a candidate pitching AI enablement. Pick one: launch with the Worker; hide the text box until then (keep the chips); or reframe it honestly: label "Send Taylor a question," button "Send," reply "I'll pass this to Taylor."
- **The first screen hides who you are.** In hero mode, the headline ("Teacher turned content designer, still teaching.") and the brand line are hidden behind TA. A recruiter's first view is a chatbot asking "What are you hiring for?" with your name only in the nav. Keep the name and headline visible above TA, and make TA the helper underneath it.
- **No resume PDF.** The resume page has no download, and recruiters ask for one. Add "Download PDF" at the top. There's a current `Taylor_Trujillo_Resume_General.pdf` in `../resumes/`, but check its email first (handoff step 4).
- **Low-contrast text.** `--slate-light` (`#7a8694`) is 3.4:1 on the page background and 3.7:1 on white. Both fail WCAG AA for small text. It's used for case study meta lines (Role, Platform, Timeline) and resume dates. Darken it to about `#5f6b78`. This matters more than usual because accessibility is one of your listed skills.
- **Orphaned `/for/technical-enablement/` page.** It's still built, but nothing links to it. Its copy is hand-written and has drifted from the case studies, it still has the "What I Bring" section the revamp removed, and TA treats it as an unknown page. If you've sent this link out, redirect it to `/for/enablement/`. Otherwise delete it.

### Polish
- **Phone header** stacks the name over the nav and stays pinned at about 100px tall, which is an eighth of the screen. Put both on one row, or let it scroll away.
- **The "Projects" nav item** is never highlighted, even on the home page with the grid in view.
- **`ALLOWED_ORIGINS`** in `ta-worker/wrangler.toml` lists `localhost:4321`. On this machine port 4321 was taken and the dev server ran on 4322, so add that port (or a pattern) when you test TA against the Worker locally.
- **Analytics** records `?for=…` preset keys in page paths. If those keys name companies, they'll show up in GoatCounter. That's fine if the dashboard stays private.

### Checked and fine
Production build is clean (17 pages, no warnings). Every image and video the case studies reference exists. The reduced-motion handling for TA's view transitions works. The embedded-form case study's note that ~2x is "an association, not proof of cause" is exactly what a hiring manager will probe for, so keep it.

---

## How this stacks up against the competition

**Where it's ahead of most content design and learning portfolios**
- **Results lead.** Most portfolios in these fields show deliverables (a course, a style guide). Yours leads with outcomes: 40%→75%, 45% fewer cases, ~2x activation. That's the biggest advantage, so keep it on every card.
- **Live proof.** "See it live" links to real Academy courses and help articles. Many competitors can only show screenshots because of NDAs.
- **Honest measurement.** The caveats and "what I learned" sections read as senior.
- **A memorable story.** "Teacher turned content designer, still teaching" is distinctive, and TA as a teaching assistant carries the theme through the site.
- **TA itself** is a working demo of AI enablement for the AI track, as long as it works well.

**Where it's at risk**
1. **A chat-first front door is a bet.** Recruiters skim in seconds, and many are skeptical of portfolio chatbots. Today TA hides your headline and can't answer typed questions yet. Make TA optional, not the gate: headline and work first, TA as a guide.
2. **Every card is text only.** Content design and instructional design reviewers expect to see the work. You already have screenshots in `public/images/`, so add a thumbnail to each featured card and the TA spotlight card.
3. **No human presence.** There's no photo, About section or "Before tech" story, and the teaching background (your differentiator) only shows up in the resume. Add a short About with a photo, even three sentences long.
4. **The content strategy track is the thinnest.** TA's top pick for content strategy is the 2023 resource center: a foundation project with no results strip or images. Until you have a newer help center or information architecture case study, consider leading that track with Embedded form activation or the Academy redesign (both are tagged `content`) and keep the resource center second. Also give the resource center a results strip, since its 45% and 1,000+ admins a month numbers are strong.
5. **Three tracks can read as "generalist."** The /for/ pages and presets help. Make sure every application link points to the matching /for/ page or preset, not the generic home page.

---

## Suggested order

1. Blockers: the fade-in fix, the TA content gutter, social meta tags and favicon
2. TA: conversation cleanup, height, question box wording
3. Cards, links, dividers, tiles, skill hover, contrast
4. Headline visible in hero mode, resume PDF, retire or redirect technical-enablement
5. After launch: card thumbnails, About section, content strategy spotlight, Worker
