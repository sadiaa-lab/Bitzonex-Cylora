// Static verification of the built output. No browser needed.
//
//   node .arttmp/verify-ssg.mjs
//
// Exits non-zero on the first failure. The assertions are the ones that catch
// the failure modes this build can actually have: a route rendering the wrong
// tree, the CSS inline step silently not running, a noindex page shipping a
// canonical, a prerendered body coming out empty, and a marketing claim that
// crept in that we cannot stand behind.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seo, SITE } from '../src/data/seo.js'
import { BRAND, RELAY_ENDPOINT } from '../src/data/site.js'
import { ALL_ROUTES, INDEXABLE_ROUTES, outputMap } from './routes.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')

// The route to output path map. It was derived here from src/routes.js plus a
// rule about where each route's file lands; it now comes from routes.mjs, which
// reads the file names straight out of the export.
//
// The reason it is derived at all is unchanged and worth keeping: every
// assertion in this file loops over OUTPUT, so a route missing from it is a
// route that skips the head tags, the JSON-LD, the risk warning, the third party
// sweep and the placeholder check, and reports green while doing it. A hand
// written map is a map that rots, and the first version of this one silently
// stopped checking two routes the day they were added.
const OUTPUT = outputMap()

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

function read(rel) {
  try {
    return readFileSync(path.join(OUT, rel), 'utf8')
  } catch {
    return null
  }
}

console.log('--- files ---')
for (const [route, rel] of Object.entries(OUTPUT)) {
  let size = 0
  try {
    size = statSync(path.join(OUT, rel)).size
  } catch {
    /* missing */
  }
  ok(`${rel} exists and is not empty`, size > 0, `${size} bytes`)
}

// THE CSS ARRIVED INLINED, WENT LINKED, AND CAME BACK INLINED, and this block
// has followed it both ways rather than being rewritten a third time.
//
// The Vite build read the one CSS file and pasted it into a <style> block in
// every prerendered page, so nothing blocked the first paint. Next emits a
// <link rel="stylesheet"> to one hashed file in _next/static/css/ instead,
// which is render blocking on the first page and free on every page after it,
// because the file is cached rather than re-sent eleven times.
//
// The rule behind the old checks still holds and is still tested: the CSS has to
// ship, and it has to still contain the two rules whose absence is invisible.
// What changed is where it is read from, so the checks read it from the file.
console.log('\n--- the stylesheet ships, and carries the rules that matter ---')
const home = read('index.html') ?? ''

// THE CSS ARRIVES ONE OF TWO WAYS AND BOTH ARE ACCEPTED, because this check has
// now been on both sides of that line. Next links a hashed stylesheet by
// default; `experimental.inlineCss` in next.config.mjs puts it back in a <style>
// block, which is what the Vite build did and what Lighthouse asks for, since a
// linked stylesheet is a render-blocking request.
//
// A check that insisted on one shape would fail on a correct build the moment
// that flag changed, and the failure would look like a missing stylesheet. What
// actually matters is unchanged: the CSS ships with the page, and it carries the
// rules whose absence is invisible.
const cssLink = [...home.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1])
const styleBlocks = [...home.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])

ok(
  'the stylesheet ships, linked or inlined',
  styleBlocks.length > 0 || cssLink.length > 0,
  `${styleBlocks.length} inline, ${cssLink.length} linked`,
)

const css = (() => {
  if (styleBlocks.length) return styleBlocks.join('\n')
  if (!cssLink[0]) return ''
  try {
    return readFileSync(path.join(OUT, cssLink[0].replace(/^\//, '')), 'utf8')
  } catch {
    return ''
  }
})()
ok('the stylesheet is not empty', css.length > 5000, `${css.length} chars`)

// The honeypot is hidden by CSS, so a build that dropped the rule would leave
// the field visible to visitors and defeat the point of having it.
ok('the stylesheet carries the honeypot rule', css.includes('.hp'))

// The minifier drops the space after the colon, so match loosely.
ok(
  'the stylesheet carries the reduced-motion block',
  /@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css),
)
// The html.js selector is the load-bearing part. `.js .reveal` alone ties with
// the rule that hides it and only wins on source order, which is a fragile
// thing to depend on for whether content is readable.
ok(
  'reduced motion overrides the reveal hide rule at higher specificity',
  /reduce\)\{[^@]*html\.js \.reveal[^{]*\{[^}]*opacity:1/.test(css),
  'the html.js .reveal override is missing from the reduced-motion block',
)

console.log('\n--- nothing unused or oversized ships ---')
{
  const root = readdirSync(OUT).filter((f) => f.endsWith('.png'))
  const allowed = new Set(['og-image.png', 'apple-touch-icon.png'])
  const stray = root.filter((f) => !allowed.has(f))
  ok('no stray PNGs at the root of the export', stray.length === 0, stray.join(', '))

  // Nothing over 400 KB anywhere. The flag set is 242 SVGs and lives under
  // public/flags, so this is also what catches one of them being replaced by a
  // rasterised export.
  const big = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else {
        const size = statSync(full).size
        if (size > 500 * 1024) big.push(`${path.relative(OUT, full)} (${Math.round(size / 1024)} KB)`)
      }
    }
  }
  walk(OUT)
  // The ceiling was 400 KB when the site was nine pages. Twenty two pages of
  // section data are in the bundle, so it moved. This is the number to watch
  // if the bundle keeps growing: the pages are prerendered, so nothing here
  // blocks first paint, but it is still what a visitor downloads to hydrate.
  ok('no asset over 500 KB', big.length === 0, big.join(', '))

  // Every country in the picker needs its flag, or the field renders a broken
  // image for that visitor.
  const flags = readdirSync(path.join(OUT, 'flags')).filter((f) => f.endsWith('.svg'))
  ok('every country has a flag', flags.length === 242, `${flags.length} flags`)
  for (const iso of ['au', 'nz', 'gb', 'us', 'in', 'za', 'ng']) {
    ok(`the ${iso.toUpperCase()} flag ships`, flags.includes(`${iso}.svg`))
  }
}

console.log('\n--- prerendered body is real ---')
for (const [route, rel] of Object.entries(OUTPUT)) {
  const html = read(rel) ?? ''
  // THE MARKUP IS MEASURED BETWEEN <main> AND </main> RATHER THAN INSIDE A
  // <div id="root">. That div was where the Vite build mounted React and where
  // it wrote the prerendered HTML; Next renders the body itself, so there is no
  // #root to look in.
  //
  // The assertion itself is the single most important one in this file and it is
  // unchanged: an empty body means the prerender produced nothing and the page
  // is a blank shell until JavaScript runs.
  const m = html.match(/<main id="main">([\s\S]*)<\/main>/)
  const body = (m?.[1] ?? '').replace(/<[^>]*>/g, '').trim()
  ok(`${route}: the pre-rendered body carries text`, body.length > 200, `${body.length} chars`)
}

// THE HOMEPAGE HEADLINE HAS TO CARRY THE BRAND. Asked for on 2026-10-16, after
// the headline was found to be the one prominent place on the site where
// "Bitzonex Cylora" did not appear: it read "The AI Trading Platform Australia
// Can Count On", which had the category and the market but not the name.
//
// This is asserted rather than left to review because a headline is exactly the
// kind of copy that gets rewritten for rhythm, and the rewrite that drops the
// brand reads better and is worth less. The check is on the rendered <h1>, not on
// src/data/home.js, so moving the headline into a component does not slip past.
{
  const home = read('index.html') ?? ''
  const h1 = home.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
  const text = h1.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

  ok('the homepage has exactly one <h1>', (home.match(/<h1/g) || []).length === 1)
  ok('and it names the brand', text.includes(BRAND), text)
  ok(
    'and it carries the category phrase',
    /ai trading platform/i.test(text),
    text,
  )
}

console.log('\n--- head is correct per route ---')
const titles = new Set()
const canonicals = new Set()
for (const [route, rel] of Object.entries(OUTPUT)) {
  const html = read(rel) ?? ''
  const conf = seo[route]

  const titleCount = (html.match(/<title>/g) || []).length
  ok(`${route}: exactly one <title>`, titleCount === 1, `${titleCount}`)

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]
  // The built title is HTML escaped, so "Terms & Conditions" ships as
  // "Terms &amp; Conditions". Compare against the escaped form rather than
  // the raw string, or the ampersand reads as a mismatch.
  const expectedTitle = conf.title.replace(/&/g, '&amp;')
  ok(`${route}: title matches seo.js`, title === expectedTitle, `got "${title}"`)
  if (title) {
    // Measured on the decoded text: the entity is one character to a reader,
    // and to a search engine showing the result.
    ok(
      `${route}: title is under 60 characters`,
      conf.title.length <= 60,
      `${conf.title.length} chars: ${conf.title}`,
    )
  }

  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
  ok(`${route}: description is under 155 characters`, desc.length <= 155, `${desc.length} chars`)

  const canonicalCount = (html.match(/rel="canonical"/g) || []).length
  if (conf.canonical) {
    ok(`${route}: one canonical`, canonicalCount === 1, `${canonicalCount}`)
    ok(`${route}: canonical is self-referencing`, html.includes(`href="${conf.canonical}"`), conf.canonical)
    canonicals.add(conf.canonical)
  } else {
    // noindex and a canonical are contradictory signals. These two routes
    // must carry the first and not the second.
    ok(`${route}: noindex page carries NO canonical`, canonicalCount === 0, `${canonicalCount}`)
    ok(`${route}: robots is noindex`, html.includes('content="noindex, nofollow"'))
  }

  ok(`${route}: robots matches seo.js`, html.includes(`content="${conf.robots}"`))

  // Next splits the client bundle into chunks and emits however many script
  // tags that takes, so "exactly one module script" and "exactly one
  // modulepreload" no longer describe anything true. What still matters is that
  // the page ships a bundle from its own origin and that nothing third party is
  // loaded, which is what these two check instead.
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1])
  ok(
    `${route}: ships at least one script, all from this origin`,
    scripts.length > 0 && scripts.every((s) => s.startsWith('/_next/') || s.startsWith('/')),
    scripts.join(', '),
  )
  // Exactly one third party script is allowed, and it is the analytics tag.
  // Anything else external is still a failure, which is the part of the old
  // "loads no third party script" check that survives the tag arriving.
  const thirdParty = scripts.filter((s) => /^(https?:)?\/\//.test(s))
  ok(
    `${route}: loads only the declared third party script`,
    thirdParty.length === 0 || thirdParty.every((s) => /googletagmanager\.com/.test(s)),
    thirdParty.join(', '),
  )

  ok(`${route}: lang is en-AU`, html.includes('<html lang="en-AU"'))
  // noSocial routes (the 404 and the thank you page) carry no social tags at
  // all rather than a card pointing at a page that asks not to be shared.
  if (conf.noSocial) {
    ok(`${route}: noindex page carries no social tags`, !html.includes('property="og:'))
  } else {
    ok(`${route}: og:locale is en_AU`, html.includes('content="en_AU"'))
  }
  ok(`${route}: skip link is present`, html.includes('Skip to content'))

  // The risk warning has to reach a visitor who never opens the disclosure
  // page, so it is asserted on every route rather than only on that one. The
  // wording is the operator's, from the homepage brief, so the check is on the
  // substance - high risk, and no advice - rather than on one sentence.
  ok(
    `${route}: carries the risk warning`,
    /involves high risk/.test(html) && /does not provide financial advice/.test(html),
    'the footer risk note is missing or has been softened',
  )

  titles.add(title)
}
ok('every route has a distinct title', titles.size === Object.keys(OUTPUT).length, `${titles.size} unique`)
// Derived, not a literal. This said `=== 7` and adding two pages on 2026-10-13
// turned a passing check into a failing one for a reason that had nothing to
// do with canonicals.
//
// Derived from the routes that actually HAVE a canonical, not from every
// indexable route: /thank-you is indexable-prefixed in name only and carries
// noindex with no canonical, so counting it would have failed the check for
// the opposite reason on the first pass at this fix.
const routesWithCanonical = INDEXABLE_ROUTES.filter((r) => seo[r]?.canonical)
ok(
  'no two routes share a canonical',
  canonicals.size === routesWithCanonical.length,
  `${canonicals.size} canonicals for ${routesWithCanonical.length} routes that have one`,
)

console.log('\n--- the one third party tag, on every page ---')
// THIS BLOCK USED TO ASSERT THE ABSENCE OF ANALYTICS, and it flipped on
// 2026-10-15 when the operator supplied a GA4 tag and a Search Console
// verification meta. The comment that was here said the day a tag arrives,
// three edits move together and this block flips to asserting presence. That is
// what happened, and the three edits were made in one commit:
//   1. the tag in app/layout.jsx's head, which every prerendered page renders;
//   2. the hosts allowed in vercel.json's CSP, in script-src, connect-src and
//      img-src - without this the tag is blocked in production while every
//      local check still passes;
//   3. section 4 of the privacy policy rewritten, since a policy promising no
//      tracking becomes a false statement the moment a tag lands.
//
// The assertion is now the exact thing rather than its absence, which is
// strictly harder to satisfy: the analytics host has to be there, the
// measurement ID has to be the declared one, the other trackers on the banned
// list must still be absent, and the CSP has to allow every host the page
// actually calls. A suite that checked only the tag would pass while it was
// blocked in production.
const ANALYTICS_HOST = /googletagmanager\.com|google-analytics\.com/i
const BANNED_TRACKERS = /doubleclick|facebook\.net|hotjar|clarity\.ms|segment\.|mixpanel|amplitude|googlesyndication|googleadservices/i
const MEASUREMENT_ID = 'G-FN2NJZN79E'
const SEARCH_CONSOLE = 'Bavv7bjzg-wfF6OEZowIlFvq9hItgAV1_y5Hl6QkIPw'

for (const [route, rel] of Object.entries(OUTPUT)) {
  const html = read(rel) ?? ''
  ok(`${route}: carries the analytics tag`, ANALYTICS_HOST.test(html))
  ok(`${route}: carries the declared measurement ID`, html.includes(MEASUREMENT_ID))
  ok(`${route}: carries the Search Console verification meta`, html.includes(SEARCH_CONSOLE))
  ok(`${route}: carries no advertising or social tracker`, !BANNED_TRACKERS.test(html))
}

{
  const csp = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))
    .headers.flatMap((h) => h.headers)
    .find((h) => h.key === 'Content-Security-Policy').value

  // THE ALLOWED HOSTS ARE NAMED, ONE BY ONE, rather than the assertion being
  // "there are none". Until 2026-10-15 script-src was `'self' 'unsafe-inline'`
  // and connect-src listed the relay, so the checks were written as exclusions:
  // no external script host, and connect-src allowed the relay and nothing else.
  // Both are now false by design, and rewriting them as a named allow-list is
  // stricter than either - a second host added at any point fails here, whether
  // it was added to the CSP or to the page.
  //
  // 'unsafe-inline' has to stay in script-src. The html.js class script and the
  // gtag config snippet are both inline, and a statically prerendered page has
  // nowhere to put a nonce.
  const scriptSrc = csp.match(/script-src([^;]*)/)?.[1] ?? ''
  const connectSrc = csp.match(/connect-src([^;]*)/)?.[1] ?? ''

  const hostsIn = (directive) => [...directive.matchAll(/https?:\/\/([^\s;]+)/g)].map(([, h]) => h)

  // THE RELAY HOST IS READ FROM site.js, NOT TYPED HERE. It was typed here, and
  // when the relay moved to meridianc-au.com on 2026-11-05 this suite would have
  // gone on asserting the old host in the CSP and failing a correct site. A
  // relay change is four edits, not one - site.js, the CSP, and the two test
  // harnesses - and this is the fifth place it used to live without anybody
  // counting it.
  const RELAY_HOST = RELAY_ENDPOINT.replace(/^https?:\/\//, '').split('/')[0]

  const ALLOWED_SCRIPT_HOSTS = ['www.googletagmanager.com']
  const ALLOWED_CONNECT_HOSTS = [
    RELAY_HOST,
    'www.googletagmanager.com',
    '*.google-analytics.com',
  ]

  const scriptHosts = hostsIn(scriptSrc)
  const connectHosts = hostsIn(connectSrc)

  ok(
    'script-src allows only the analytics host',
    scriptHosts.every((h) => ALLOWED_SCRIPT_HOSTS.includes(h)),
    scriptHosts.join(', '),
  )
  ok(
    'connect-src allows the relay and analytics, and nothing else',
    connectHosts.every((h) => ALLOWED_CONNECT_HOSTS.includes(h)) &&
      connectHosts.includes(RELAY_HOST),
    connectHosts.join(', '),
  )
  ok("script-src keeps 'unsafe-inline' for the inline snippets", scriptSrc.includes("'unsafe-inline'"))
  // The dot is escaped because the host is a variable now, and an unescaped dot
  // in a RegExp matches any character - which would let
  // "meridiancXau.com" satisfy a form-action check meant for "meridianc-au.com".
  const formActionRe = new RegExp(`form-action[^;]*${RELAY_HOST.replace(/\./g, '\\.')}`)
  ok('and the form may only post there', formActionRe.test(csp), csp)
  ok('and no advertising host is allowed anywhere', !BANNED_TRACKERS.test(csp), csp)
}

// The privacy policy is the third edit the standing brief calls for, and it is
// a promise the code has to keep. Each half is asserted: the page says there is
// no tracking, and the pages above are checked for the absence that makes it
// true.
{
  const privacy = read('privacy.html') ?? ''
  // The disclosure has to name what is actually running, not merely stop
  // denying it. An analytics tag with a privacy policy that says "we may use
  // analytics" is a policy that told the reader nothing, and the measurement ID
  // is the part a reader can check for themselves.
  ok('the privacy policy discloses Google Analytics', /Google Analytics 4/.test(privacy))
  ok('and names the measurement ID', privacy.includes(MEASUREMENT_ID))
  ok(
    'and says the IP address goes to Google',
    /records your IP address/.test(privacy),
  )
  ok(
    'and still denies advertising trackers',
    /no advertising pixel on this website/.test(privacy),
  )
  ok(
    'the privacy policy says the timezone hint is local',
    /does not call an IP geolocation service/.test(privacy),
  )
  // Comments are stripped before the sweep. This file's own header says "no IP
  // geolocation call here", so testing the raw source reports the promise as
  // its own violation - a check that can never pass is worse than no check.
  // What is left is the code, and the code is what the promise is about.
  const detectCode = readFileSync(path.join(ROOT, 'src/lib/detectCountry.js'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
  ok(
    'and the code keeps the promise',
    !/\bfetch\s*\(|XMLHttpRequest|navigator\.geolocation|https?:\/\//i.test(detectCode),
    detectCode.match(/\bfetch\s*\(|XMLHttpRequest|navigator\.geolocation|https?:\/\/\S*/i)?.[0] ?? '',
  )
}

console.log('\n--- structured data ---')
for (const [route, rel] of Object.entries(OUTPUT)) {
  const html = read(rel) ?? ''
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  const conf = seo[route]
  ok(`${route}: ${conf.schema.length} JSON-LD block(s)`, blocks.length === conf.schema.length, `${blocks.length}`)
  for (const [, raw] of blocks) {
    let parsed = null
    try {
      parsed = JSON.parse(raw)
    } catch (e) {
      ok(`${route}: JSON-LD parses`, false, e.message)
      continue
    }
    const ids = []
    const walk = (node) => {
      if (!node || typeof node !== 'object') return
      if (typeof node['@id'] === 'string') ids.push(node['@id'])
      for (const v of Object.values(node)) {
        if (Array.isArray(v)) v.forEach(walk)
        else walk(v)
      }
    }
    walk(parsed)
    const foreign = ids.filter((id) => id.startsWith('http') && !id.startsWith(SITE))
    ok(`${route}: @id values point at ${SITE}`, foreign.length === 0, foreign.join(', '))
  }
}

// The FAQ page's structured data has to match the questions actually on the
// page. Google treats a mismatch between FAQPage markup and visible content as
// spam, and the two are built from one array so they cannot drift.
{
  const faqHtml = read('faq.html') ?? ''
  const block = [...faqHtml.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(([, raw]) => {
      try {
        return JSON.parse(raw)
      } catch {
        return null
      }
    })
    .find((d) => d?.['@type'] === 'FAQPage')
  ok('the FAQ page carries FAQPage markup', Boolean(block))
  const questions = block?.mainEntity?.map((q) => q.name) ?? []
  // Eight, which is what the 2026-10-14 brief supplies. It was fifteen when the
// FAQ page carried its own longer set; the two now render the same eight, so the
// floor moves to match rather than the schema silently shrinking.
  ok('FAQPage carries every question', questions.length >= 8, `${questions.length} questions`)

  // THE HOMEPAGE AND THE FAQ PAGE ANSWER THE SAME EIGHT QUESTIONS, and this is
  // the check that holds them to it. They are two arrays in two files that have
  // to carry the same words, which is exactly the arrangement that drifts: the
  // homepage was refreshed on 2026-10-16 and two of the eight answers quietly
  // stopped matching the FAQ page.
  //
  // A count is not enough. The assertion is that every question on one appears
  // on the other WITH THE SAME ANSWER, in both directions, so a question added
  // to one and forgotten on the other fails here rather than shipping.
  {
    const { FAQ_TEASER } = await import('../src/data/home.js')
    const { FAQ_PAGE } = await import('../src/data/pages.js')
    const flat = FAQ_PAGE.groups.flatMap((g) => g.items)
    const byQuestion = new Map(flat.map((i) => [i.q, i.a]))

    const missing = FAQ_TEASER.items.filter((i) => !byQuestion.has(i.q)).map((i) => i.q)
    const differing = FAQ_TEASER.items
      .filter((i) => byQuestion.has(i.q) && byQuestion.get(i.q) !== i.a)
      .map((i) => i.q)
    const extra = flat.filter((i) => !FAQ_TEASER.items.some((h) => h.q === i.q)).map((i) => i.q)

    ok('the homepage and the FAQ page ask the same questions', missing.length === 0 && extra.length === 0,
      `only on homepage: ${missing.join(', ')} | only on FAQ page: ${extra.join(', ')}`)
    ok('and answer each of them the same way', differing.length === 0, differing.join(', '))
  }
  const missing = questions.filter((q) => !faqHtml.includes(q.replace(/&/g, '&amp;')))
  ok('every FAQPage question is visible on the page', missing.length === 0, missing.join(' | '))
}

console.log('\n--- what must NOT be published ---')
const all = Object.entries(OUTPUT).map(([, rel]) => read(rel) ?? '')
const joined = all.join('\n')
// An invented or affirmative claim is the failure that matters most on a page
// like this. These look for the claim being MADE, not the word appearing: the
// FAQ asks "Does Bitzonex Cylora guarantee profits?" precisely so it can answer
// "no", and a naive /guarantee/ sweep would flag the denial.
//
// Every page except the legal ones. With twenty two pages a fixed slice no
// longer covers the site, and a page left out of the slice is a page the
// sweep silently stops checking.
const LEGAL = ['terms.html', 'privacy.html', 'risk-disclosure.html', '404.html', 'thank-you.html']
const marketing = Object.entries(OUTPUT)
  .filter(([, rel]) => !LEGAL.includes(rel))
  .map(([, rel]) => read(rel) ?? '')
  .join('\n')
  // The stylesheet comes out before any of the sweeps below run, because the
  // build inlines it into every page and none of it is copy a reader can see.
  // This is not hypothetical: adding `aspect-ratio: 4 / 5` to one rule made
  // this suite report that the site was publishing a star rating, four times,
  // and the only thing wrong was that a CSS value happens to look like one.
  //
  // Script tags are stripped TOO, with one exception, and both halves of that
  // are load bearing.
  //
  // Everything except JSON-LD comes out because Next ships an RSC payload in an
  // inline script - a serialised copy of the entire page, escape sequences and
  // all - and it carries the stylesheet's text with it. That put
  // `aspect-ratio:4/5` back into the "marketing copy" the claims sweep below
  // reads, and the suite reported that the site was publishing a star rating
  // fourteen times. Stripping `<style>` alone was not enough once the CSS was
  // inlined, because the same CSS arrives twice: once in the style block and
  // once inside the payload.
  //
  // JSON-LD stays, and that is the half worth keeping. A rating or an offer
  // price in structured data is exactly the kind of claim this sweep exists to
  // catch, and it is where an invented figure would do the most damage.
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi, ' ')

// The sentence a match sits in, so a denial can be told from a claim.
const sentenceAround = (text, index) => {
  const before = text.lastIndexOf('.', index)
  const after = text.indexOf('.', index)
  return text.slice(before + 1, after < 0 ? undefined : after + 1)
}
const NEGATED = /\b(no|not|never|without|doesn’t|does not|don’t|do not|can’t|cannot|isn’t|is not)\b/i

const banned = [
  [/\b(we|you)\s+guarantee\b/i, 'an affirmative guarantee'],
  [/guaranteed\s+(returns?|profits?|income|gains?|results?)\b/i, 'guaranteed returns'],
  [/\brisk[- ]free\b/i, 'risk-free'],
  [/\bpassive income\b/i, 'passive income'],
  [/\bAFSL\b/i, 'an AFSL number'],
  [/\bABN\b(?!\s*\/)/i, 'a bare ABN'],
  [/\d+\s*%\s*(accuracy|win rate|return)/i, 'a performance percentage'],
  [/trusted by [\d,]+/i, 'a customer count'],
  [/\b\d+[\d,]*\+?\s+(traders|investors|users|customers|members)\b/i, 'a user count'],
  [/\b\d(\.\d)?\s*\/\s*5\b/, 'a rating'],
  [/\b\d[\d,]*\s+(reviews|ratings|testimonials)\b/i, 'a review count'],
]
for (const [re, what] of banned) {
  // A match inside a sentence that denies the thing is the page doing its job,
  // not a claim. "No guaranteed profits" is the opposite of the failure this
  // check exists for, and flagging it would push the copy towards saying
  // nothing at all about risk.
  const hits = [...marketing.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`))]
    .map((m) => m[0])
    .filter((_, i, arr) => {
      const idx = arr.length ? marketing.indexOf(arr[i]) : -1
      return idx >= 0 && !NEGATED.test(sentenceAround(marketing, idx))
    })
  ok(`no ${what} on the marketing pages`, hits.length === 0, hits.slice(0, 3).join(', '))
}

// The positive form of the same thing: the denial must actually be there, not
// merely absent from a blocklist. Matched loosely on the question, because the
// point is that the answer exists somewhere rather than that it is phrased one
// particular way.
ok(
  'the site states plainly that returns are not guaranteed',
  // The phrasing moved with the 2026-10-14 brief. What matters is that a denial
  // exists somewhere in the site's own words, not which sentence it is in, so
  // this matches the new wording and the old one.
  (/guarantee any returns/i.test(joined) || /never promise guaranteed profits/i.test(joined)) &&
    (/No, and we never will\./.test(joined) || /we will never promise/i.test(joined)),
)

// NO FIGURES AT ALL, and that is the strictest form of the rule rather than a
// gap in it. The standing brief says every number on the page has to come from
// the operator, and no figures were supplied for this site: no minimum deposit,
// no fee, no return and no accuracy percentage. So the assertion is that the
// site publishes no currency amount and no percentage anywhere.
//
// Written this way round on purpose. "The deposit figure matches" cannot fail
// when the figure is removed, and "there is no figure" cannot pass when one is
// invented to fill space - which is the actual failure mode being guarded.
{
  // The same text-only reduction verify-copy uses, and it is load bearing here.
  // `joined` is raw markup, which carries the inlined stylesheet, and a
  // stylesheet is made of "width: 100%" and "180deg" gradients. Sweeping raw
  // HTML for percentages reports CSS as a claim about returns.
  const copy = joined
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')

  // NOT "no figures anywhere". The site publishes prices in two places on the
  // homepage - the ticker strip and the engine panel. So the assertion is the
  // one that still protects a visitor now that those figures carry no label:
  // EXACTLY these figures and no others.
  //
  // That distinction matters more since 2026-10-12, when the operator had the
  // "sample data, not live prices" line removed. With the label gone, this
  // sweep is the only thing standing between the page and a number nobody
  // checked - an accuracy claim, a return, a minimum deposit - appearing
  // beside real looking prices.
  //
  // The expected set is read from src/data/home.js, the same module the
  // components render from. That is what makes it non brittle in the useful
  // direction: a price added to the ticker is allowed without touching this
  // file, and a figure invented in a paragraph somewhere fails here.
  //
  // The gap worth knowing about: a bare decimal with no currency symbol, such
  // as the EUR/USD quote, is in the allowed set but is not matched by the
  // sweep below. Currency amounts and percentages are the two shapes a claim
  // about money takes, and those are the two that are covered.
  // NOTHING TO ALLOW BUT THE DEPOSIT. This was a set built from the sample
  // market figures the ticker and the scan panel published; both came out on
  // 2026-10-14, so the only currency figure the site prints is the minimum
  // deposit the operator supplied. An empty percentage set is the honest
  // version: the site publishes no percentages at all.
  const allowedMoney = new Set()
  const allowedPercent = new Set()

  // The one figure on this site that is neither a sample market price nor a
  // calculation: the minimum deposit. The operator supplied AU$250 in the
  // 2026-10-14 brief, which is exactly the condition under which a number is
  // allowed to ship - it came from them rather than from us. Anything else that
  // looks like money still fails this sweep, so this is a named allowance and
  // not a hole. Both spellings are here because the brief writes it with the
  // dollar sign and the trailing full stop lands inside the match.
  allowedMoney.add('AU$250')
  allowedMoney.add('AU$250.')

  // A leading currency SYMBOL, and no bare "USD"/"GBP" alternative. There was
  // one, and it matched the currency pair name: "EUR/USD 1.0842" stripped of
  // its tags reads as "USD1.0842", which is not a figure anybody published.
  // The trade is that an amount written as "USD 500" would now slip past this
  // sweep - worth it to stop the check crying wolf on every forex pair.
  // Trailing punctuation is stripped before the comparison. "AU$250," inside a
  // sentence and "AU$250." at the end of one are both the same published figure,
  // and enumerating each punctuation mark it might be followed by is a check
  // that fails every time somebody writes a new sentence.
  const money = [...copy.matchAll(/(?:AU\$|A\$|\$)\s?\d[\d,.]*/g)].map((m) =>
    m[0].replace(/\s/g, '').replace(/[.,]+$/, ''),
  )
  const strayMoney = money.filter((value) => !allowedMoney.has(value))
  ok(
    `no currency figure outside the sample data (${money.length} published, ${allowedMoney.size} allowed)`,
    strayMoney.length === 0,
    strayMoney.slice(0, 5).join(', '),
  )

  // The sign is part of the match. Without it the sweep finds "1.24%" against
  // a data file that says "+1.24%", and every single figure reads as a stray.
  const percents = [...copy.matchAll(/[+-]?\d+(?:\.\d+)?\s?%/g)].map((m) => m[0].replace(/\s/g, ''))
  const strayPercent = percents.filter((value) => !allowedPercent.has(value))
  ok(
    `no percentage outside the sample data (${percents.length} published, ${allowedPercent.size} allowed)`,
    strayPercent.length === 0,
    strayPercent.slice(0, 5).join(', '),
  )

  // And the figures are actually there, so deleting the ticker data to make
  // the checks above pass is not a way through.
  ok('the sample market figures are published', money.length > 0, `${money.length} found`)
}
// The claims the operator's brief listed and the operator chose to leave out,
// because none could be verified. Each is asserted absent so one cannot be
// reintroduced by a later edit without the suite saying so.
for (const [re, what] of [
  [/256[\s-]?bit/i, 'the 256-bit encryption strength'],
  [/regulated broker/i, 'the regulated broker partner claim'],
  [/account manager/i, 'the promised account manager call'],
  [/demo mode/i, 'the demo mode claim'],
  [/thousands of data points/i, 'the data points per second figure'],
]) {
  ok(`${what} stays out of the copy`, !re.test(joined), joined.match(re)?.[0] ?? '')
}
ok(
  'the site states it does not give financial advice',
  /we do(?: not|n’t) (?:give|provide) financial advice|does(?: not|n’t) provide financial advice/i.test(joined),
)
// The one ordering rule on the homepage that is not cosmetic. A reader should
// meet the downside before being asked for a phone number, so the risk band has
// to come before the form in the document, not merely look like it does.
// THE RISK WARNING HAS MOVED, AND THIS RECORDS WHERE TO.
//
// The rule is that a reader meets the downside before being asked for a phone
// number. That was expressible while the form sat near the foot of the page: the
// risk band went above it. The 2026-10-14 brief puts the form in the hero, which
// is the first section, so no risk element can be above it - there is nothing
// above the first thing on the page.
//
// A one sentence risk strip was put directly above the form card to keep the
// rule, and the operator asked for it to come out on 2026-10-14. So the rule is
// now met in the two places it still can be, and this asserts both rather than
// asserting a position that no longer exists:
//
//   * the footer carries the full warning on every page, including this one;
//   * the safety section on the homepage states the same thing in longer form.
//
// If the form ever moves back down the page, restore the positional check. This
// is where it was, and it is written down rather than deleted so that comes back
// as a decision instead of a rediscovery.
ok(
  'the homepage states the trading risk in the footer and in the safety section',
  /involves high risk and may not suit every investor/i.test(home) &&
    /Trading always carries risk/i.test(home),
  'the footer warning and the safety section both have to be present on the homepage',
)
ok(
  'the risk disclosure is linked from the homepage',
  /href="\/risk-disclosure"/.test(home),
  'the footer links it; if that link goes, the warning has nowhere to point',
)

// Placeholder tokens were removed site wide at the operator's request
// (2026-10-05). No page may carry a bracketed token any more - a stray one
// means an owner supplied value regressed to "[SOMETHING]" and is shipping to
// visitors, which is exactly the failure mode these checks exist for.
const TOKEN = /\[[A-Z][A-Z /]*\]/
for (const [route, rel] of Object.entries(OUTPUT)) {
  const hit = (read(rel) ?? '').match(TOKEN)
  ok(`${route}: carries no placeholder token`, !hit, hit?.[0] ?? '')
}

// The site claims no licence, no ABN and no entity name - a position stated by
// absence rather than by a flagged token. This asserts the absence is still
// there and nobody has invented one.
//
// Measured on visible text only. An Australian company number is 9 digits and
// an ABN is 11, so a bare digit-run check looks right, but run against the raw
// HTML it matches inside SVG coordinates: a drawn candlestick at y="37.0685..."
// hands it eleven digits after the decimal point and it reports a registration
// number that is not there. Stripping the markup first is what makes the check
// mean what it says.
{
  const visible = joined
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
  const hit = visible.match(/\b\d{9,11}\b/)
  ok('no company registration number is published', !hit, hit?.[0] ?? '')
}

// The domain is displayed in the footer of every page.
for (const [route, rel] of Object.entries(OUTPUT)) {
  ok(`${route}: the domain appears in the footer`, (read(rel) ?? '').includes('bitzonexcylora-au.com'))
}

console.log('\n--- the form ---')
// Three documents render the one form component: the homepage at #register,
// /contact, and /create-account. All three are checked, because a field that
// exists on two of them and not the third is the drift the single component
// exists to prevent.
for (const rel of ['index.html', 'contact.html', 'create-account.html']) {
  const html = read(rel) ?? ''
  for (const id of ['firstName', 'lastName', 'email', 'phone']) {
    ok(`${rel}: input#${id} is prerendered`, html.includes(`id="${id}"`), '')
  }
  ok(`${rel}: honeypot is prerendered`, html.includes('name="company"'))
  ok(`${rel}: honeypot is not reachable by keyboard`, html.includes('tabindex="-1"'))
  ok(`${rel}: consent checkbox is prerendered`, html.includes('id="agree"'))
  // React emits the attribute name as written in JSX. Attribute names are
  // ASCII case insensitive in HTML, so noValidate="" and novalidate="" are the
  // same attribute to the browser; the check below just has to agree.
  ok(`${rel}: the form is noValidate`, /<form[^>]*\snovalidate/i.test(html))
  ok(`${rel}: no email is hardcoded into the form`, !html.includes('value="jordan@example.com"'))
}

// The relay host has to be in the CSP connect-src, or the request is blocked
// in production while every local check still passes.
{
  const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))
  const csp = vercel.headers
    .flatMap((h) => h.headers)
    .find((h) => h.key === 'Content-Security-Policy')?.value ?? ''
  const host = RELAY_ENDPOINT.replace(/^https?:\/\//, '').split('/')[0]
  ok('the CSP allows the relay host for connect-src', csp.includes(`connect-src 'self' https://${host}`), csp)
  ok('the CSP allows the relay host for form-action', csp.includes(`form-action 'self' https://${host}`), csp)
  ok('the CSP blocks third party frames', /frame-ancestors 'self'/.test(csp), csp)

  // THE CSP HAS TO LIST EVERY HOST THE PAGE ACTUALLY CALLS, and until
  // 2026-10-15 the assertion here was "script-src is self and nothing else",
  // which was true and is now wrong. What matters is not the count of hosts but
  // that the list and the page agree: every external host in the markup has to
  // appear in the directive that governs it, and no host may appear that the
  // page does not use.
  const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src')) ?? ''
  const connectSrc = csp.split(';').find((d) => d.trim().startsWith('connect-src')) ?? ''
  const imgSrc = csp.split(';').find((d) => d.trim().startsWith('img-src')) ?? ''

  ok('the CSP allows the analytics script', scriptSrc.includes('https://www.googletagmanager.com'), scriptSrc)
  ok('the CSP allows the analytics connection', connectSrc.includes('https://*.google-analytics.com'), connectSrc)
  ok('the CSP allows the analytics beacon image', imgSrc.includes('https://*.google-analytics.com'), imgSrc)
  ok('the CSP allows no advertising host', !BANNED_TRACKERS.test(csp), csp)

  // The inline config snippet needs 'unsafe-inline' in script-src, because a
  // statically prerendered page has nowhere to put a nonce. Asserted rather than
  // left implicit, since removing it breaks analytics silently in production.
  ok("the CSP allows the inline config snippet", scriptSrc.includes("'unsafe-inline'"), scriptSrc)
}

// And every route in the seo config is actually served by a rewrite.
{
  const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))
  const rewritten = new Set(vercel.rewrites.map((r) => r.source))
  for (const route of ['/about', '/create-account', '/how-it-works', '/contact', '/faq', '/bitzonex-cylora-reviews', '/terms', '/privacy', '/risk-disclosure', '/thank-you']) {
    ok(`vercel rewrites ${route}`, rewritten.has(route))
  }
}

console.log(`\n${failures === 0 ? 'ALL SSG CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
process.exit(failures ? 1 : 0)
