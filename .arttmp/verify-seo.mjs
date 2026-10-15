// SEO audit of the built output.
//
//   node .arttmp/verify-seo.mjs
//
// Reads out/ directly rather than a running server: this is about what a
// crawler is served, and a crawler sees the file, not a rendered page.
//
// Covers the things that are cheap to get wrong and expensive to notice:
// duplicated titles, descriptions that Google will truncate, a heading
// hierarchy that skips a level, structured data that does not parse, and a
// sitemap that lists URLs the site does not serve (or omits ones it does).
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_ROUTES, outputMap } from './routes.mjs'
import { seo } from '../src/data/seo.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')

// Derived from the route list the site is built from. A hand written copy of
// this list was how the twenty content pages ended up outside the SEO audit:
// the suite passed, and it was checking nine pages out of twenty two.
const PAGES = ALL_ROUTES.map((route) => ({
  route: route === 'home' ? '/' : `/${route}`,
  file: outputMap()[route],
  expectIndex: route !== 'thank-you' && route !== '404',
}))

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

const read = (file) => readFileSync(path.join(OUT, file), 'utf8')
const text = (html, re) => html.match(re)?.[1]?.trim() ?? null

// Google truncates around these. Being under is not a ranking factor, but
// being over means the end of the sentence never gets read.
const TITLE_MAX = 60
const DESC_MIN = 70
const DESC_MAX = 160

function main() {
  const titles = new Map()
  const descs = new Map()
  const canonicals = new Map()

  for (const { route, file, expectIndex } of PAGES) {
    const html = read(file)
    console.log(`\n--- ${route} (${file}) ---`)

    // ---- title ----
    const title = text(html, /<title>([^<]*)<\/title>/)
    ok('has a title', Boolean(title))
    if (title) {
      // Measured on the decoded text. "Terms &amp; Conditions" is 21 characters
      // to a search result, not 25, and the entity would inflate the count.
      const shown = title.replace(/&amp;/g, '&').replace(/&#39;/g, "'")
      ok(`title is ${shown.length} chars (<= ${TITLE_MAX})`, shown.length <= TITLE_MAX, shown)
      ok('title is not a placeholder', !/lorem|untitled|test/i.test(shown), shown)
      if (titles.has(shown)) ok(`title is unique (also on ${titles.get(shown)})`, false, shown)
      else titles.set(shown, route)
    }

    // ---- description ----
    const desc = text(html, /<meta name="description" content="([^"]*)"/)
    ok('has a meta description', Boolean(desc))
    if (desc) {
      ok(
        `description is ${desc.length} chars (${DESC_MIN}-${DESC_MAX})`,
        desc.length >= DESC_MIN && desc.length <= DESC_MAX,
        desc,
      )
      if (descs.has(desc)) ok(`description is unique (also on ${descs.get(desc)})`, false, desc)
      else descs.set(desc, route)
    }

    // ---- canonical + robots ----
    const canonical = text(html, /<link rel="canonical" href="([^"]*)"/)
    const robots = text(html, /<meta name="robots" content="([^"]*)"/)
    ok('has a robots directive', Boolean(robots), String(robots))

    if (expectIndex) {
      ok('is indexable', /^index/.test(robots ?? ''), String(robots))
      ok('has a canonical', Boolean(canonical), String(canonical))
      ok('canonical is absolute', /^https:\/\//.test(canonical ?? ''), String(canonical))
      if (canonical) {
        if (canonicals.has(canonical)) ok(`canonical is unique (also on ${canonicals.get(canonical)})`, false, canonical)
        else canonicals.set(canonical, route)
      }
    } else {
      ok('is noindex', /noindex/.test(robots ?? ''), String(robots))
      // A noindex page with a canonical is telling a crawler two different
      // things, so the tag has to be gone, not just ignored.
      ok('carries no canonical', canonical === null, String(canonical))
    }

    // ---- language + social ----
    ok('declares a language', /<html lang="en-AU"/.test(html))
    if (expectIndex) {
      const ogImage = text(html, /<meta property="og:image" content="([^"]*)"/)
      ok('og:image is absolute', /^https:\/\//.test(ogImage ?? ''), String(ogImage))
      ok('has a Twitter card', /name="twitter:card"/.test(html))
      ok('has an og:title', /property="og:title"/.test(html))
    } else {
      // These two pages carry no social tags at all: they are not landing
      // pages, and a card pointing at a page that asks not to be shared is a
      // contradiction.
      ok('carries no social tags', !/property="og:/.test(html) && !/name="twitter:/.test(html))
    }

    // ---- headings ----
    const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
      level: Number(m[1]),
      text: m[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    }))
    const h1s = headings.filter((h) => h.level === 1)
    ok(`${route}: exactly one h1 (found ${h1s.length})`, h1s.length === 1, h1s.map((h) => h.text).join(' | '))

    // A skipped level (h2 straight to h4) breaks the outline a screen reader
    // navigates by, and it is nearly always a styling accident.
    const skips = []
    let prev = 0
    for (const h of headings) {
      if (prev && h.level > prev + 1) skips.push(`h${prev} -> h${h.level} at "${h.text.slice(0, 30)}"`)
      prev = h.level
    }
    ok(`${route}: heading levels are not skipped`, skips.length === 0, skips.join('; '))

    const empty = headings.filter((h) => !h.text)
    ok(`${route}: no empty headings`, empty.length === 0, `${empty.length} empty`)

    // ---- structured data ----
    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    let ldOk = true
    const types = []
    for (const [, raw] of blocks) {
      try {
        const parsed = JSON.parse(raw)
        const list = Array.isArray(parsed) ? parsed : [parsed]
        for (const node of list) {
          if (!node['@context']) ldOk = false
          if (node['@type']) types.push(node['@type'])
        }
      } catch {
        ldOk = false
      }
    }
    ok(`${blocks.length} JSON-LD block(s) all parse with @context`, ldOk, types.join(', '))

    // ---- images ----
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0])
    const noAlt = imgs.filter((i) => !/\balt=/.test(i))
    ok('every img has an alt attribute', noAlt.length === 0, `${noAlt.length} without`)

    // ---- link text ----
    const links = [...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((m) =>
      m[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(),
    )
    const vague = links.filter((t) => /^(click here|here|read more|more|link)$/.test(t))
    ok('no vague link text', vague.length === 0, vague.join(', '))
  }

  // ---------------------------------------------------------------- sitemap
  console.log('\n--- sitemap.xml ---')
  const sitemap = readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])
  const indexable = PAGES.filter((p) => p.expectIndex).map((p) => p.route)

  ok(`lists ${urls.length} URLs`, urls.length > 0)
  for (const route of indexable) {
    // Compared against the canonical in src/data/seo.js rather than rebuilt by
    // concatenating the origin and the path. Those two agree on every route but
    // one, and the one is the homepage: seo.js and the sitemap both say
    // `https://bitzonexcylora-au.com` with no trailing slash, and rebuilding the
    // string produced `.../` and reported a mismatch against the sitemap the
    // check was reading. Comparing to the source of truth cannot do that, and it
    // is the stronger assertion anyway - the sitemap and the canonical are
    // supposed to be the same string, and this is where that is held.
    const key = route === '/' ? 'home' : route.slice(1)
    const expected = seo[key].canonical
    ok(`sitemap lists ${route} at its canonical`, urls.includes(expected), expected)
  }
  ok('sitemap excludes /thank-you', !urls.some((u) => u.includes('thank-you')))
  ok('sitemap excludes the 404', !urls.some((u) => u.includes('404')))
  ok('every sitemap URL is one the site serves', urls.length === indexable.length, `sitemap ${urls.length}, indexable ${indexable.length}`)

  // -------------------------------------------------------------- robots.txt
  console.log('\n--- robots.txt ---')
  const robots = readFileSync(path.join(OUT, 'robots.txt'), 'utf8')
  ok('allows crawling', /Allow: \//.test(robots))
  ok('points at the sitemap', /Sitemap: https:\/\/bitzonexcylora-au\.com\/sitemap\.xml/.test(robots))
  // A Disallow on /thank-you would stop crawlers fetching it, so they would
  // never see its noindex tag - the tag is the reliable signal.
  ok('does not Disallow /thank-you', !/Disallow:\s*\/thank-you/.test(robots))

  console.log(`\n${failures === 0 ? 'ALL SEO CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  process.exit(failures ? 1 : 0)
}

main()
