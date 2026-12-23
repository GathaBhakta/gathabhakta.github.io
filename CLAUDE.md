# gathabhakta.github.io

Research / grad school portfolio for Gatha Bhakta, served at https://gathabhakta.github.io/. One static `index.html` (inline CSS + one inline `<script>`) plus `assets/weather.js` and `assets/practice.js` (the Practice timeline and card; role data lives there, with a plain-list fallback in `index.html`, so edit both), no build, no dependencies. Open the file directly in a browser to check work.

## Current design (December 2026)

This section replaces older statements below where they differ (section order, fonts, column width, centred sections).

- Pages: `index.html` (`#index` homepage with intro, research interests and publication; `#projects`; `#practice`; `#contact`) and `about.html` (education). Sidebar and most styles are duplicated in both, so edit both.
- Fonts: PP Mondwest (headings) and PP NeueBit (nav, years) load only where installed, because there is no web licence yet; visitors get Lora and DM Sans. Do not commit PP font files. Body text is DM Sans.
- Selected work cards are static HTML in `index.html`. The lead card is National Gallery of Art (ArtSwipe) with a looping video (`assets/nga.mp4`); the other thumbnails are stand-in drawings.
- `nga.html` is the ArtSwipe case study, linked from the lead card; its images are in `assets/nga/`. It duplicates the sidebar and styles too, so sidebar changes go in all three pages. It was generated from the local draft `mock/nga-twocol.html`; edit `nga.html` directly from now on.
- Homepage load transition (`assets/intro.js` plus a small script and style in `<head>`): headline letter by letter with a pink flash, then the rest fades in; Selected work fades only on a direct jump from the menu. Skipped for reduced motion and for links to another section.
- Extras: wand cursor (`assets/wand-cursor.svg`, `assets/wand-pointer.svg` over links), click and drag sparkles (`assets/sparkle.js`), pink text selection with brown text.
- On desktop the homepage headline starts level with the first sidebar item, and later section headings level with the name (a small script at the end of each page measures it).
- Seasonal snow (`assets/snow.js`, **homepage only**: never add it or its button to case studies or any new page) through 25 January 2027, then it switches itself off (preview with `?date=YYYY-MM-DD`). A shower on homepage arrival; the top-right `Snow Day!` button makes snow that collects beside the sidebar (15% of screen height, with a snowman; 50% at the end of a page after extra presses). Hover brushes it away. Flakes, drift and snowman share a 4px pixel (`STEP`); keep them matched.
- Weather card: the city and time beside the caption are a button that swaps between the visitor's sky and Surat's.
- The lock icon beside `visitor garden` is a label only; the link still opens.
- `nga.html` opens with `assets/nga.mp4` instead of a still. Its editable Figma version, the base for a case study template: https://www.figma.com/design/jnGT10M0LHNwKfTksP9GNW
- `mock/`, `project-options/` and `practice-options/` are local drafts and are not committed.

## Repos and URLs

- This repo, `GathaBhakta/gathabhakta.github.io` (public), is the GitHub **user site**, so it serves at the root. Pages is on, from `main` at `/`.
- `GathaBhakta/research` (public, local copy `C:\Users\gatha\research`) used to be the page at `/research`. It now holds only a redirect page pointing here. Do not put content there.
- `GathaBhakta/gathanewfolio` (local `C:\Users\gatha\gathanewfolio`) is the separate design/hero portfolio, served at `/gathanewfolio`. Do not touch it from here.
- The main design portfolio is gathaabhakta.com (source `C:\Users\gatha\portfolio`). The hero link to it was removed for now, on request.
- A push to `main` publishes within a minute or two. Verify with `gh api repos/GathaBhakta/gathabhakta.github.io/pages --jq .status` and a `curl` of the URL.

## Layout

- `index.html`: everything. Sections in order, with ids matching the sidebar nav: `index` (hero), `research` (interests), `publications`, `projects` (selected work), `education`, `practice` (roles), `contact`.
- `assets/sidebar-flower.svg`: the active-item flower from the Figma sidebar. Used as a CSS background on `.sb__mark`, right-aligned.
- `cv.pdf` does not exist yet. The sidebar `cv.pdf` link is `hidden` and a HEAD request in the script reveals it only if the file is published. Adding the file is all that is needed.

## Design source

Figma file `d37TvBQDFPgdQUpHVNno7I` ("Research"), sidebar frame node `72:153`. Only the sidebar has been designed so far; the main content column is my own layout in the portfolio's earlier cream/Lora/DM Sans style, now on white. Read designs with the Figma MCP (`get_design_context`, load the `figma-design-to-code` skill first, `create_session` before any file tool).

## Sidebar

- `aside.sb`, sticky, full height, width `--sb-w: clamp(232px, 18.5vw, 264px)` (about 237px at 1280, matching the design).
- Tokens are CSS variables prefixed `--sb-`: `#fff` background, `#D6D6D6` lines, `#2C2018` fg, `#685A54` muted, `#A0A0A0` numbers/caption, `#FDF0F4` active fill, `#F6DDE6` active border, `#A84E6E` links. Fonts: name Lora 500; subtitle, nav labels and links DM Sans; numbers, caption and field line DM Mono 300 (Figma draws JetBrains Mono throughout, changed on request). Type scale is `--fs-s` 14px (the floor: nothing smaller than 10pt, except the ASCII weather art at 10px), `--fs-m` 16px, `--fs-l` 18px; use these rather than new sizes. On desktop `#practice` is at least one screen tall, so Contact starts below the fold. Above 860px wide and 600px tall every section is a centred, snapping screen (`scroll-snap-type: y mandatory`, off for reduced motion); Selected work is taller and scrolls freely.
- Active item = pink fill + flower; set by an IntersectionObserver scroll-spy (`rootMargin -20% 0 -65% 0`) that toggles `.is-active` and `aria-current`. Nav links and section ids must stay in sync (the script maps `href="#id"` to `id`).
- The footer divider is a dashed line that deliberately runs edge to edge (`margin: 0 -20px` with matching padding).
- The pink card above the caption shows animated ASCII art of the visitor's local weather, and the caption matches it (`assets/weather.js`). Location is IP-based (get.geojs.io, no permission prompt), weather is Open-Meteo; neither needs a key. The sky also follows day or night. Festival art and calendar live in `assets/festivals.js` (only New Year's Eve, New Year (Jan 1 to 7), Valentine's, Halloween, Thanksgiving (US visitors), Christmas, Ganesh Utsav, Navratri, Dussehra, Diwali, Eid; no national or flag holidays, on request; shown the week ending on the date). **Moving festival dates are listed only up to 2028.** Test with `&time=`, `&festival=diwali`, or `&date=YYYY-MM-DD&country=IN`. Preview states with `?weather=sunny|night|partly|partlynight|cloudy|fog|drizzle|rain|snow|storm`.
- Responsive: at `max-width: 860px` the sidebar becomes a static top bar (name row, horizontally scrolling nav, field + email line). The pink card, flower and footer divider are hidden there.

## Content and tokens

- Page colours: `--cream` is now `#FFFFFF` (the variable name is a leftover), rules `#D6D6D6` / `#E9E9E9`, headings use `#2C2018`, accent links `--pink-ink #B5648F`. Headings are Lora, body is DM Sans.
- All facts on the page come from the user's resume PDF and her portfolio case-study files. Where they disagreed (project years), the resume won. The portfolio case studies contain placeholder "dummy" metrics: never use those.
- Only metrics from the resume appear: 75% tester approval (ArtSwipe), 42-person tree test, 70% finding-friends improvement, 14+ students interviewed, SUS 50.9 to 70, 8+ eye-tracking sessions, 50% faster production (Amplify).

## Open items

- Sidebar subtitle reads "MS IXD/ B.Arch" (as in Figma) but the page text and resume say MS Human-Computer Interaction. Needs a decision.
- No `cv.pdf` yet.
- The EduCHI 2024 paper has no title or link.
- The research-interest wording is Claude's summary of her work, not her words; she has not signed off on it.
- Only the sidebar is designed in Figma; the main column may get a redesign.
- Not tested on a real phone, only headless Chrome and a 390px iframe.

## Working here

- Commit with real messages. Pushing to `main` publishes the public site, so the user asked for pushes explicitly during setup; confirm before pushing anything new or sensitive (the repo is public and `CLAUDE.md` itself is served at `/CLAUDE.md`).
- Use the Write tool for large HTML edits. A long heredoc containing apostrophes broke the shell once.
- Headless screenshots: Chrome `--headless=new --window-size=W,H --screenshot=...`. Chrome ignores window widths below about 500, so test phone layouts with an iframe at 390px.
