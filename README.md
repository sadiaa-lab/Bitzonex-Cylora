# Bitzonex Cylora

Marketing site for Bitzonex Cylora, an AI trading platform aimed at Australian
residents.
Domain: `bitzonexcylora-au.com`.

Next.js (App Router) with a **static export**, no component library. Every route
is prerendered to plain HTML at build time and hydrated in the browser. Nothing
runs on a server.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Next dev server. No prerender, no inlined CSS. |
| `npm run build` | Production build into `out/`, including `sitemap.xml`. |
| `npm run start` | Serves a built app. Not used here - the export is static. |
| `npm run audit` | Runs all ten audit suites. Builds first. |
| `npm run images` | Redraws `og-image.png`, `apple-touch-icon.png`, `favicon.svg`. |
| `npm run photos` | Re-encodes `.imgtmp/` into `public/images/`. |

`npm run images` and `npm run photos` are not part of the build. A build that
reaches the network or needs a rasteriser is a build that fails somewhere else.

## Routes

`/` · `/about` · `/how-it-works` · `/contact` · `/faq` ·
`/bitzonex-cylora-reviews` · `/terms` · `/privacy` · `/risk-disclosure` ·
`/thank-you` · `404`

One folder per route under [app/](app/). There is deliberately no separate
register page: the form lives on the homepage at `#register` and on `/contact`,
and every legacy path (`/signup`, `/register`, `/get-started` and friends)
redirects to the homepage rather than to a stub.

`/thank-you` is `noindex, nofollow` with no canonical (the two are
contradictory signals). `app/not-found.jsx` is served with a **real 404
status**, never as an SPA fallback returning the homepage at 200.

## Why the stack changed, and what it cost

This site was React + Vite with a hand written router, a hand written SSG in
`scripts/build.mjs`, and a `dist/404.html` plus a host rewrite to get a real 404.
The operator asked for Next.js on 2026-10-15, and the standing brief in
`CLAUDE.md` §5 names React + Vite, so this is a deliberate departure rather than
a drift.

The conversion is a change of plumbing and nothing else. Every component, every
data file and the whole stylesheet are the same files with the same contents.
What moved:

| Was | Now |
|---|---|
| `src/App.jsx` router + `src/routes.js` | Folders under `app/` |
| `src/components/Seo.jsx` writing the head at runtime | `generateMetadata` via [src/lib/metadata.js](src/lib/metadata.js) |
| `scripts/build.mjs` prerendering each route | `next build`, `output: 'export'` |
| The sitemap block in `build.mjs` | [app/sitemap.js](app/sitemap.js), same filter |
| `dist/404.html` + a vercel.json rewrite | `app/not-found.jsx` |
| CSS inlined into every page | One hashed stylesheet in `_next/static/` |
| `about/index.html` | `about.html`, so vercel.json's rewrites moved with it |

**The one substantive change to the site's own data:** the homepage canonical in
`src/data/seo.js` lost its trailing slash. Next normalises the root of a URL
when it builds a canonical, so `https://bitzonexcylora-au.com/` came out without
it however it was passed in. Rather than a post-build step rewriting the output
to disagree with the framework, the source of truth moved one character and the
canonical, the `og:url` and the sitemap agree again - they all read that line.

**What Next did NOT change, and the audit proves it:** the form still posts the
same JSON to the same relay with the same `offerName`; `/thank-you` is still
noindex with no canonical; the 404 still answers with a real 404 status; and the
site still loads no third party script.

## The design system: Layered Panels

A light, soft, high key page built from big rounded panels that overlap each
other, sitting on colour fields that bleed to the edges of the viewport. Depth
comes from stacking and from shadow rather than from outlines. The reasoning is
written out at the top of [src/index.css](src/index.css).

**Read that header before changing a token**, because this is the third design
system this site has had and the first two are the reason the third looks the
way it does.

### Why it was rebuilt twice

The first build cloned a sibling's component tree and changed the palette, the
copy and the photographs. The second replaced the entire visual language with a
ruled, hairline, shadowless system and gave every section a different
arrangement. Both were rejected.

The second rejection is the useful one. The layout genuinely was varied and it
was still not attractive, because a page made entirely of hairline rows at one
width is uniform however many different shapes you cut it into. Austere is a
choice, and it was not the one this brand wanted. What replaced it is the
opposite of austere, and it is what the operator's own reference for the brand
showed from the start: big soft cards, gradients, overlapping panels, colour as
a field rather than as an edge.

### The three devices that make the layout its own

**1. Panels overlap.** The market panel sits on the hero, a card hangs off its
bottom corner, a status badge off its top corner, the ticker floats over the
hero's lower edge, the caveat card is pinned to the photograph, and the closing
picture straddles the gradient band. Nothing else in `c:/ZeetechProjects/`
stacks anything on anything - those sites are flat grids in a vertical column.

**2. Panels are not all the same size.** The coverage grid is a bento: two wide
tinted cells and four narrow ones across two rows, so the eye moves diagonally
through the block. The trust strip and the method pillars each lift their middle
card.

**3. The grid breaks.** Colour fields run edge to edge while their contents stay
in the container, so the page has a background that changes under it rather than
a stack of full width bands.

### The colour

Deep cylinder blue carrying the brand, with a tangerine accent, on a cool near
white canvas. The portfolio already runs navy and lime, burgundy and sand,
indigo and mint, teal and gold, black and red, olive and amber and violet, which
left two families: a blue-leaning petrol darker than the mid teals, and a true
orange where the nearby golds and ambers are muted and yellow.

Four things about it that are not preferences:

- **White on `--brand-600` is the button fill** at 7.6:1. `--brand-500` does not
  clear 4.5:1, which is why buttons use 600 and 500 is only a decorative edge.
- **On the dark bands the primary button is the accent, not the brand.** A
  brand button there is a dark blue shape on a dark blue surface.
- **Nothing goes under 0.77rem (12.3px).** `verify-responsive.mjs` holds every
  piece of text to a 12px floor, and badge chips shipped under it twice across
  the rebuilds and failed on four viewports each time.
- **The pair table in `.arttmp/verify-a11y.mjs` is the authority.** It recomputes
  every WCAG ratio from the custom properties as the browser actually resolved
  them.

### Traps this layout creates, all of which bit once

**A decorative pseudo-element counts as overflow.** The two glow circles on the
dark bands were `position: absolute` with negative offsets and `overflow:
hidden` on the parent. That looks identical to a background layer and it is not:
an absolutely positioned child contributes to the parent's scrollable overflow
even when that overflow is hidden, so both bands reported a `scrollWidth` wider
than every viewport they were measured at. Both are background layers now. If
you add a decorative shape, make it a background.

**Overlapping needs room beside the thing being overlapped.** The status badge
hangs off the panel's top corner on desktop and becomes an ordinary pill above
it below 900px, because on a phone the panel is full width and the badge landed
on top of the panel's own caption.

**Three numbers move together on the hero.** The hero's bottom padding, the
floating card's offset and the ticker's negative top margin are a set: the card
hangs into the padding and the ticker is pulled up into the same space. At
130/52/78 the card and the ticker were six pixels apart.

**Every grid that becomes one column on a phone has to be IN that rule.** The
method pillars were left out of the 640px single-column list during the rebuild,
so three cards stayed side by side at 83px each and their contents pushed the
document 3px wider than a 320px screen. Found by bisecting with a throwaway
script that hides one top-level block at a time and watches
`documentElement.scrollWidth`; that is the fastest way to find this class of bug.

## The form

One component, [RegistrationForm.jsx](src/components/RegistrationForm.jsx),
rendered on the homepage at `#register` and again on `/contact`. Never copied.

It posts JSON to `https://meridianc-au.com/webactive-gb.php` with
`offerName: 'BitzonexCylora-Site'`. The endpoint and the offer name live in
[src/data/site.js](src/data/site.js); the wire format lives in
[src/lib/submitLead.js](src/lib/submitLead.js). Read that file before changing
anything about how the form submits.

Three things about it that are not preferences:

- **`Content-Type: application/json` is load bearing.** A form-encoded body
  arrives at the relay as six empty strings.
- **A 2xx carrying `status: "error"` is a rejection**, and a non-2xx is the
  service's problem. The visitor is told different things for each, because
  telling someone to check details that were fine sends them round a loop.
- **An empty or non-JSON response body must never reach `/thank-you`.**

A relay change is never one edit. The host appears in `src/data/site.js`, in
`vercel.json`'s CSP `connect-src` **and** `form-action`, and in the `ENDPOINT`
constant of `.arttmp/test-form.mjs` and `live-probe.mjs`. A CSP that does not
list the endpoint blocks the request in production while every local check
still passes, and a test harness that no longer matches the host stops
intercepting and posts to the live endpoint instead of failing.

## Editing the copy

All page text lives in `src/data/`. The rules it is written to are asserted by
`.arttmp/verify-copy.mjs` rather than trusted:

- **Title Case on every heading word**, including the short ones.
- **No dashes at all in visible copy.** Not em, not en, not a hyphen. So it is
  "sign up", "real time" and "end to end".
- **Contractions**, except on the three legal pages, which stay uncontracted on
  purpose.
- **No figures.** No minimum deposit, no fee, no return, no accuracy
  percentage, no customer count. No figures were supplied for this site, so the
  audit asserts that none appears rather than that a particular one matches.

## The labelled sample figures

The homepage quotes prices in two places: the scan panel in the hero and the
strip under it. Neither is live. There is no market feed on this site and there
cannot be one, because a feed is a third party request and section 4 of the
privacy policy promises this site makes none.

**Both blocks carry "Sample figures, not live prices"**, and each label sits
above the figures it describes rather than in a footnote. `verify-copy.mjs`
counts the labels and checks their position, so a third figures block cannot
appear without one.

This is a departure from the sibling template, where the operator had the
labelling removed. That was their call on their site; the standing brief is that
generated figures are labelled wherever a reader could take them for live ones,
so this build carries them. Removing them means changing `src/data/home.js`,
`Ticker.jsx`, `EnginePanel.jsx` and the two assertions that hold them.

## No analytics, and what that obliges

This site loads no third party analytics, advertising pixels or social trackers,
and section 4 of the privacy policy says so. Adding a tag later is three edits
in one commit, and the first one is the trap:

1. The tag goes **above** the `<!-- Primary metadata -->` marker in
   `index.html`. `scripts/build.mjs` replaces everything from that marker down
   for each route, so a tag placed under it ships on no page at all.
2. `vercel.json`'s CSP has to allow the host in `script-src` and `connect-src`,
   or the tag is blocked in production while every local check still passes.
3. The privacy policy has to be rewritten in the same commit.

`.arttmp/verify-ssg.mjs` asserts the absence today, and the CSP holds
`script-src` to no external host at all.

## The photographs

Real photographs of trading screens, desks and Australia, from Unsplash under
the Unsplash License, listed in `.imgtmp/list.txt` with their photo ids.
`scripts/optimise-images.mjs` re-encodes the downloads into `public/images/`;
the output is committed and `.imgtmp/` is not.

They are photographs rather than drawn charts on purpose. A rendered chart on a
trading page reads as live market data to a visitor whatever the caption says,
and there is no live feed here to back that reading up. A photograph of a
screen cannot be mistaken for a quote in the same way.

## The brand mark

A ring with a gap and the accent carried as a dot sitting in it. The name gave
the shape: "Cylora" suggests a circle, and a ring is the honest picture of
something that goes round continuously. The gap and the dot are what stop it
reading as a loading spinner.

The same geometry appears in four places and they are kept in step by hand:
[Logo.jsx](src/components/Logo.jsx), `public/favicon.svg`, the data URI icon in
`index.html`, and the tile drawn by [scripts/make-images.mjs](scripts/make-images.mjs).
Change one, change all four.

## Verifying

```
npm run audit
```

Ten suites, run by [.arttmp/run-all.mjs](.arttmp/run-all.mjs). The runner builds
first, then starts a server and **checks it is serving this site before running
anything**. That check is not optional: this machine usually has several
sessions running at once, and an audit pointed at a sibling project's server
does not error, it reports nonsense.

That is not hypothetical here. During this build a screenshot run picked up
another project's server on a port it had been using a few minutes earlier, and
produced a full set of perfectly good images of the wrong product. Any suite you
run by hand needs the same care:

```
node .arttmp/serve-out.mjs 4455
curl -s http://localhost:4455/ | grep '<title>'   # must say Bitzonex Cylora
node .arttmp/verify-a11y.mjs http://localhost:4455
```

`serve-out.mjs` reads vercel.json's rewrites and redirects rather than repeating
them, so the local server and the edge cannot disagree about where a path goes.
It is the same rule the rest of the harness follows: one source, or the test and
production drift while both report green.

`live-probe.mjs` is deliberately not part of the run. It is the one suite that
posts to the live relay, which rate-limits to three attempts per five minutes
per IP.
