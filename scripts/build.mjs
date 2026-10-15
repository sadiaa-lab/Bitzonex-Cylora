// =========================================================
// Production build
// =========================================================
//   1. vite build          -> client bundle in dist/, hashed assets, the
//                             homepage defaults in the head
//   2. vite build --ssr    -> compiles scripts/prerender-entry.jsx (JSX and
//                             React) into .ssr-dist/ so Node can render it
//   3. prerender           -> renderRoute(route) for every route, producing
//                             the markup that goes inside #root
//   4. assemble            -> one full HTML document per route, each with its
//                             own baked head (title, description, keywords,
//                             robots, canonical, Open Graph, Twitter, JSON-LD)
//                             and the CSS inlined so nothing blocks the first
//                             paint
//
// Every tag written here mirrors what <Seo/> sets at runtime, so a hydrated
// page's head is identical to the one the server shipped. If you change one,
// change the other, or dev and production start disagreeing.
// =========================================================
import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { OG_HEIGHT, OG_IMAGE, OG_WIDTH, SITE, seo } from '../src/data/seo.js'
import { BRAND } from '../src/data/site.js'
import { ALL_ROUTES } from '../src/routes.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(ROOT, 'dist')
const assetsDir = path.join(dist, 'assets')
const ssrDir = path.join(ROOT, '.ssr-dist')

const escAttr = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Route key -> output file, keyed the same way seo.js is keyed.
const OUTPUT = Object.fromEntries(
  ALL_ROUTES.map((route) => [
    route,
    route === 'home' ? 'index.html' : route === '404' ? '404.html' : `${route}/index.html`,
  ]),
)

// The per route title/meta/canonical/social block. Mirrors Seo.jsx field for
// field, including the two cases that are easy to get wrong: a route with no
// canonical gets no <link rel="canonical"> at all rather than an empty one,
// and a noindex route gets no social tags rather than a card pointing at a
// page that asks not to be shared.
function headMeta(conf) {
  const lines = []
  lines.push(`    <title>${escText(conf.title)}</title>`)
  lines.push(`    <meta name="description" content="${escAttr(conf.description)}" />`)
  if (conf.keywords) lines.push(`    <meta name="keywords" content="${escAttr(conf.keywords)}" />`)
  lines.push(`    <meta name="robots" content="${escAttr(conf.robots)}" />`)
  if (conf.canonical) lines.push(`    <link rel="canonical" href="${escAttr(conf.canonical)}" />`)

  if (conf.noSocial) return lines.join('\n')

  const og = {
    'og:site_name': BRAND,
    'og:title': conf.title,
    'og:description': conf.description,
    'og:url': conf.canonical || `${SITE}/`,
    'og:image': OG_IMAGE,
    'og:image:alt': conf.ogImageAlt,
    'og:image:width': OG_WIDTH,
    'og:image:height': OG_HEIGHT,
    'og:image:type': 'image/png',
    'og:type': 'website',
    'og:locale': 'en_AU',
  }
  for (const [key, value] of Object.entries(og)) {
    lines.push(`    <meta property="${key}" content="${escAttr(value)}" />`)
  }

  const twitter = {
    'twitter:card': 'summary_large_image',
    'twitter:title': conf.title,
    'twitter:description': conf.description,
    'twitter:image': OG_IMAGE,
  }
  for (const [key, value] of Object.entries(twitter)) {
    lines.push(`    <meta name="${key}" content="${escAttr(value)}" />`)
  }

  return lines.join('\n')
}

// Same data-seo-jsonld marker and JSON.stringify output as Seo.jsx, with "<"
// escaped so the script content survives HTML parsing intact.
function jsonLd(conf) {
  return (conf.schema || [])
    .map(
      (data) =>
        `    <script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    )
    .join('\n')
}

function documentFor(prefix, staticHead, css, moduleTag, body, conf) {
  const ld = jsonLd(conf)
  return `${prefix}
${staticHead.trimEnd()}
${headMeta(conf)}
${ld ? `${ld}\n` : ''}    <style>
${css}
    </style>
    ${moduleTag}
  </head>
  <body>
    <div id="root">${body}</div>
  </body>
</html>
`
}

const log = (step, message) => console.log(`[build] ${step} - ${message}`)

// ---------------- 1) client build ----------------
rmSync(dist, { recursive: true, force: true })
log('vite', 'client build')
execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' })

// ---------------- 2) SSR bundle of the prerender entry ----------------
rmSync(ssrDir, { recursive: true, force: true })
log('vite', 'SSR build of the prerender entry')
execSync('npx vite build --ssr scripts/prerender-entry.jsx --outDir .ssr-dist', {
  cwd: ROOT,
  stdio: 'inherit',
})

// ---------------- 3) render every route to markup ----------------
const ssrFile = readdirSync(ssrDir).find((f) => f.startsWith('prerender-entry') && f.endsWith('.js'))
if (!ssrFile) throw new Error('SSR bundle not found in .ssr-dist')
const { default: prerender } = await import(pathToFileURL(path.join(ssrDir, ssrFile)).href)
const pages = prerender()

// ---------------- 4) assemble full HTML documents ----------------
const template = readFileSync(path.join(dist, 'index.html'), 'utf8')
const headOpen = template.indexOf('<head>')
const marker = '<!-- Primary metadata'
const headStart = headOpen + '<head>'.length
const staticEnd = template.indexOf(marker, headStart)
if (headOpen < 0 || staticEnd < 0) {
  throw new Error('Could not find <head> or the "Primary metadata" marker in the built index.html')
}

const prefix = template.slice(0, headOpen + '<head>'.length)
const staticHead = template.slice(headStart, staticEnd)

const entryMatch = template.match(/<script type="module"[^>]*src="([^"]+\.js)"/)
if (!entryMatch) throw new Error('Entry module script not found in the built index.html')
const entrySrc = entryMatch[1]
const moduleTag = `<link rel="modulepreload" crossorigin href="${entrySrc}">\n    <script type="module" crossorigin src="${entrySrc}"></script>`

const cssFiles = readdirSync(assetsDir).filter((f) => f.endsWith('.css'))
if (cssFiles.length !== 1) {
  throw new Error(`Expected exactly 1 CSS file, found ${cssFiles.length}: ${cssFiles.join(', ')}`)
}
const css = readFileSync(path.join(assetsDir, cssFiles[0]), 'utf8')

let wrote = 0
for (const [route, relative] of Object.entries(OUTPUT)) {
  const conf = seo[route]
  if (!conf) throw new Error(`No seo config for route "${route}"`)
  const body = pages[route]
  if (typeof body !== 'string' || !body.length) throw new Error(`Route "${route}" rendered no markup`)

  const out = path.join(dist, relative)
  mkdirSync(path.dirname(out), { recursive: true })
  writeFileSync(out, documentFor(prefix, staticHead, css, moduleTag, body, conf))
  wrote++
}

// The CSS is inlined into every page, so shipping the file as well would be
// dead weight the browser never asks for.
rmSync(path.join(assetsDir, cssFiles[0]))
rmSync(ssrDir, { recursive: true, force: true })

// ---------------- 5) sitemap ----------------
// Written from the same seo config the pages are built from, so a route can
// never be missing from the sitemap or present in it while carrying noindex.
// Two things are filtered out on purpose: /thank-you, which is noindex, and
// the 404, which is not a URL anyone should be sent to.
const indexable = Object.entries(seo).filter(
  ([route, conf]) => route !== '404' && route !== 'thank-you' && conf.robots.includes('index'),
)

const today = new Date().toISOString().slice(0, 10)
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...indexable.flatMap(([, conf]) => [
    '  <url>',
    `    <loc>${escText(conf.canonical || `${SITE}/`)}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '  </url>',
  ]),
  '</urlset>',
  '',
].join('\n')

writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
log('sitemap', `${indexable.length} indexable routes`)

log('done', `${wrote} prerendered HTML files written, CSS inlined, ${cssFiles[0]} removed`)
