// Whole site health check.
//
//   node .arttmp/verify-site.mjs [baseUrl]
//
// The other suites each check one dimension of one page. This one walks the
// whole site the way a visitor and a crawler would and asks the questions that
// only make sense across every page at once:
//
//   * does every route actually serve?
//   * does every image and asset it references resolve, with real bytes?
//   * do the sitemap, the canonical tags and the routes agree with each other?
//   * does every page carry the metadata a search result needs?
//
// These are the failures that no single page can reveal: a route missing from
// the sitemap, an image that only 404s on one page, a title repeated across
// three others.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_ROUTES, outputMap } from './routes.mjs'
import { seo, SITE } from '../src/data/seo.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const BASE = process.argv[2] || 'http://localhost:4180'

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

const fileFor = (route) => outputMap()[route]
const urlFor = (route) => (route === 'home' ? '/' : `/${route}`)
const read = (route) => readFileSync(path.join(OUT, fileFor(route)), 'utf8')

async function status(url) {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'manual' })
    const body = await res.arrayBuffer()
    return { code: res.status, bytes: body.byteLength, type: res.headers.get('content-type') || '' }
  } catch (e) {
    return { code: `ERR ${e.message}`, bytes: 0, type: '' }
  }
}

async function main() {
  console.log('--- every route serves ---')
  for (const route of ALL_ROUTES) {
    const r = await status(`${BASE}${urlFor(route)}`)
    const expected = route === '404' ? 404 : 200
    ok(`${urlFor(route)} -> ${r.code}`, r.code === expected, `expected ${expected}`)
    ok(`${urlFor(route)} returns real bytes`, r.bytes > 2000, `${r.bytes} bytes`)
  }

  console.log('\n--- every asset every page references resolves ---')
  const refs = new Map()
  for (const route of ALL_ROUTES) {
    const html = read(route)
    const found = [
      ...[...html.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/<link[^>]*href="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]),
    ]
    for (const ref of found) {
      if (/^(https?:)?\/\//.test(ref) || ref.startsWith('data:') || ref.startsWith('#')) continue
      // A canonical link is an absolute production URL, not a local asset.
      if (ref.startsWith(SITE)) continue
      if (!refs.has(ref)) refs.set(ref, [])
      refs.get(ref).push(urlFor(route))
    }
  }
  for (const [ref, pages] of [...refs].sort()) {
    const r = await status(`${BASE}${ref}`)
    ok(`${ref} -> ${r.code}`, r.code === 200, `referenced by ${pages.slice(0, 3).join(', ')}`)
    if (ref.endsWith('.jpg') || ref.endsWith('.png') || ref.endsWith('.webp')) {
      ok(`${ref} is a real image`, r.bytes > 2000, `${r.bytes} bytes`)
    }
  }
  console.log(`${refs.size} unique local references across ${ALL_ROUTES.length} pages`)

  console.log('\n--- images carry dimensions and alt text ---')
  for (const route of ALL_ROUTES) {
    const html = read(route)
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0])
    const missingAlt = imgs.filter((i) => !/\balt=/.test(i))
    const missingSize = imgs.filter((i) => !/\bwidth=/.test(i) || !/\bheight=/.test(i))
    ok(`${urlFor(route)}: every image has alt`, missingAlt.length === 0, `${missingAlt.length} without`)
    // Declared dimensions are what stop the page shifting as images arrive.
    ok(`${urlFor(route)}: every image declares its size`, missingSize.length === 0, `${missingSize.length} without`)
  }

  console.log('\n--- sitemap, canonicals and routes agree ---')
  const sitemap = readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8')
  const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])
  const indexable = ALL_ROUTES.filter((r) => r !== '404' && r !== 'thank-you')

  for (const route of indexable) {
    // Against the canonical in src/data/seo.js, not rebuilt by concatenating the
    // origin and the path. That rebuild produced `https://bitzonexcylora-au.com/`
    // for the homepage and the sitemap now says `https://bitzonexcylora-au.com`,
    // so the check reported a mismatch with the file it was reading. The two are
    // supposed to be the same string, and this is where that is held.
    const expected = seo[route].canonical
    ok(`sitemap lists ${urlFor(route)} at its canonical`, listed.includes(expected), expected)
  }
  ok('sitemap has no extras', listed.length === indexable.length, `${listed.length} listed, ${indexable.length} expected`)
  ok('sitemap excludes /thank-you', !listed.some((u) => u.includes('thank-you')))
  ok('sitemap excludes the 404', !listed.some((u) => u.endsWith('/404')))
  ok('sitemap is well formed XML', sitemap.trim().startsWith('<?xml') && sitemap.trim().endsWith('</urlset>'))

  console.log('\n--- every page carries what a search result needs ---')
  const titles = new Map()
  const descriptions = new Map()
  for (const route of ALL_ROUTES) {
    const html = read(route)
    const conf = seo[route]
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''
    const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || null

    if (titles.has(title)) ok(`${urlFor(route)}: title is unique`, false, `also on ${titles.get(title)}`)
    else titles.set(title, urlFor(route))
    if (descriptions.has(desc)) ok(`${urlFor(route)}: description is unique`, false, `also on ${descriptions.get(desc)}`)
    else descriptions.set(desc, urlFor(route))

    ok(`${urlFor(route)}: has a description`, desc.length > 0)
    ok(`${urlFor(route)}: description is under 155`, desc.length <= 155, `${desc.length}`)

    if (conf.canonical) {
      ok(`${urlFor(route)}: canonical points at this page`, canonical === conf.canonical, String(canonical))
    } else {
      ok(`${urlFor(route)}: no canonical on a noindex page`, canonical === null, String(canonical))
    }
    // Social tags on everything that can be shared, and none on what cannot.
    if (conf.noSocial) ok(`${urlFor(route)}: no social tags`, !html.includes('property="og:'))
    else {
      ok(`${urlFor(route)}: has an og:image`, /property="og:image" content="https:\/\//.test(html))
      ok(`${urlFor(route)}: has a Twitter card`, html.includes('name="twitter:card"'))
    }
  }

  console.log('\n--- the files a site is expected to ship ---')
  for (const [file, what] of [
    ['robots.txt', 'robots.txt'],
    ['sitemap.xml', 'sitemap.xml'],
    ['site.webmanifest', 'the web manifest'],
    ['favicon.svg', 'the favicon'],
    ['og-image.png', 'the social card'],
    ['apple-touch-icon.png', 'the touch icon'],
  ]) {
    const r = await status(`${BASE}/${file}`)
    ok(`${what} is served`, r.code === 200, `${r.code}`)
  }
  const robots = readFileSync(path.join(OUT, 'robots.txt'), 'utf8')
  ok('robots.txt allows crawling', /Allow: \//.test(robots))
  ok('robots.txt points at the sitemap', robots.includes(`${SITE}/sitemap.xml`))
  ok('robots.txt does not block /thank-you', !/Disallow:\s*\/thank-you/.test(robots))

  const manifest = JSON.parse(readFileSync(path.join(OUT, 'site.webmanifest'), 'utf8'))
  ok('the manifest names the site', manifest.name === 'Bitzonex Cylora', manifest.name)
  ok('the manifest has icons', Array.isArray(manifest.icons) && manifest.icons.length > 0)

  console.log(`\n${failures === 0 ? 'ALL SITE CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  process.exitCode = failures ? 1 : 0
}

main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
