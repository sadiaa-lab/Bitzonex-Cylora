// Every link on every page, checked.
//
//   node .arttmp/verify-links.mjs [baseUrl]
//
// Runs against the served out/, so it tests what a visitor actually gets.
// Fetches each page, extracts every href, and sorts them into:
//
//   internal    must return 200 (or 404 for the deliberate unknown path)
//   anchor      #register must resolve to an element with that id
//   mailto/tel  must be well formed
//   external    reported but not fetched - this suite makes no outbound
//               requests beyond the local server
//
// The check that matters most here is the anchor one. A "#register" that no
// longer matches anything fails silently in a browser: the click does
// nothing, and nothing logs.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_ROUTES, outputMap } from './routes.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.argv[2] || 'http://localhost:4180'

// Read off the export rather than listed here. The listed version carried the
// old `about/index.html` shape, and when the export started writing `about.html`
// this suite did not go red - it threw ENOENT and stopped, taking the other nine
// with it, because run-all runs the suites in sequence.
const PAGES = ALL_ROUTES.map((route) => ({
  route: route === 'home' ? '/' : `/${route}`,
  file: outputMap()[route],
}))

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

const read = (file) => readFileSync(path.join(ROOT, 'out', file), 'utf8')

/** Every href in the document, plus the element it sits on. */
function hrefs(html) {
  const out = []
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const text = m[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    const scroll = m[0].match(/\bdata-scroll="([^"]*)"/)?.[1] ?? null
    out.push({ href: m[1], text, scroll })
  }
  return out
}

/** Non-anchor hrefs are also used by <img> and <link>. */
function assetRefs(html) {
  const out = []
  for (const m of html.matchAll(/<(?:img|link|script)\b[^>]*(?:src|href)="([^"]+)"/g)) out.push(m[1])
  return out
}

async function status(url) {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'manual' })
    return res.status
  } catch (e) {
    return `ERR ${e.message}`
  }
}

async function main() {
  const allHrefs = new Map()
  const anchorsByPage = new Map()

  console.log('--- collecting ---')
  const scrollByPage = new Map()
  for (const { route, file } of PAGES) {
    const html = read(file)
    for (const { href, text, scroll } of hrefs(html)) {
      if (href === '#' || href.startsWith('javascript:')) {
        ok(`${route}: no dead "#" link (${text.slice(0, 30)})`, false)
        continue
      }
      // Section links carry a clean href plus the target in data-scroll, so
      // the URL bar stays free of fragments. The href itself is a normal
      // internal link and gets checked as one; the scroll target is checked
      // separately below.
      if (scroll) {
        const list = scrollByPage.get(route) ?? []
        list.push({ target: scroll, text })
        scrollByPage.set(route, list)
      }
      if (href.startsWith('#')) {
        const list = anchorsByPage.get(route) ?? []
        list.push({ href, text })
        anchorsByPage.set(route, list)
        continue
      }
      if (!allHrefs.has(href)) allHrefs.set(href, [])
      allHrefs.get(href).push(`${route} "${text.slice(0, 28)}"`)
    }
    // Every <img> and <link> too.
    for (const r of assetRefs(html)) {
      if (!allHrefs.has(r)) allHrefs.set(r, [])
      allHrefs.get(r).push(`${route} (asset)`)
    }
  }
  console.log(`${allHrefs.size} unique hrefs across ${PAGES.length} pages\n`)

  console.log('--- internal URLs resolve ---')
  for (const [href, seen] of [...allHrefs].sort()) {
    if (/^(https?:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('data:')) continue
    const url = `${BASE}${href.startsWith('/') ? href : `/${href}`}`
    const code = await status(url)
    ok(`${href} -> ${code}`, code === 200, `linked from: ${seen.slice(0, 3).join(', ')}`)
  }

  console.log('\n--- in-page anchors resolve ---')
  // Checked against the page that carries the link, not against the homepage.
  // That was written when the only hash links on the site were homepage
  // sections. The FAQ page now has a jump row pointing at its own groups, so
  // anchors resolve per page, with the homepage ids allowed as a fallback for
  // anything that genuinely points back at a homepage section.
  const homeIds = new Set([...read('index.html').matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
  const idsFor = (file) => new Set([...read(file).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
  for (const [route, links] of anchorsByPage) {
    const file = PAGES.find((p) => p.route === route)?.file
    const ownIds = file ? idsFor(file) : new Set()
    for (const { href, text } of links) {
      const id = href.slice(1)
      ok(
        `${route}: "${text.slice(0, 24)}" -> #${id} exists on the page`,
        ownIds.has(id) || homeIds.has(id),
        `not on ${route}: ${[...ownIds].slice(0, 12).join(', ')}`,
      )
    }
  }

  console.log('\n--- scroll targets resolve ---')
  // The check that matters most on this site, and the one the browser fails
  // silently: a data-scroll target that no longer matches an id does nothing at
  // all when clicked - no scroll, no error, no console warning.
  //
  // THE COUNT IS NO LONGER ASSERTED, and that changed on 2026-10-15 when the
  // create account page was added. Every call to action that used to scroll to
  // the hero's #register now links to that page instead, and the hero's own two
  // buttons became the form's submit button and the chips under it. There are no
  // data-scroll links left anywhere on the site.
  //
  // The mechanism is kept - app/../Shell.jsx still handles it, and it is the
  // right thing the moment a section link comes back - so what is asserted is
  // the invariant rather than a count: if a data-scroll link exists, its target
  // has to exist on the page it points at. Requiring eight of them, as this did,
  // fails a site that is correct.
  let scrollTargets = 0
  for (const [route, links] of scrollByPage) {
    for (const { target, text } of links) {
      scrollTargets++
      if (target === '#top') {
        ok(`${route}: "${text.slice(0, 24)}" -> #top scrolls to the top`, true)
        continue
      }
      ok(
        `${route}: "${text.slice(0, 24)}" -> ${target} exists on the homepage`,
        homeIds.has(target.slice(1)),
        `homepage ids: ${[...homeIds].join(', ')}`,
      )
    }
  }
  // Stated, not asserted. Every data-scroll link found was resolved one
  // assertion at a time above, and there are currently none, so a check here
  // could only ever be `ok(true)` - an assertion that cannot fail is worse than
  // no assertion, because it reads as coverage that is not there.
  console.log(`      ${scrollTargets} data-scroll links on the site, all resolved above`)

  console.log('\n--- mailto and tel ---')
  for (const [href] of allHrefs) {
    if (href.startsWith('mailto:')) {
      ok(`${href} is a well-formed address`, /^mailto:[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(href), href)
    }
    if (href.startsWith('tel:')) {
      ok(`${href} is a well-formed number`, /^tel:\+?[\d\s-]{6,}$/.test(href), href)
    }
  }

  console.log('\n--- external links (reported, not fetched) ---')
  const external = [...allHrefs.keys()].filter((h) => /^https?:\/\//i.test(h))
  if (!external.length) console.log('none - the site makes no outbound links')
  for (const e of external) console.log(`      ${e}`)

  console.log(`\n${failures === 0 ? 'ALL LINK CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  // exitCode rather than exit(): this suite leaves fetch handles open, and a
  // hard exit while they are still closing trips a libuv assertion on Windows
  // that prints after the result and reads like a crash.
  process.exitCode = failures ? 1 : 0
}

main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
