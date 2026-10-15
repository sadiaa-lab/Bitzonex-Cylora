// Serves out/ the way Vercel will.
//
// `next start` is not usable here: this project is a static export, so there is
// no server build to start. A plain static file server is not enough either,
// because the site depends on the redirects and rewrites in vercel.json being
// honoured, and a server that ignored them would pass its checks while
// production redirected somewhere else entirely. This one reads both rules from
// that file, so it cannot disagree with the edge. It resolves:
//
//   /about    -> out/about.html      (the rewritten route file)
//   /about/   -> out/about.html
//   /_next/*  -> out/_next/*         (the hashed bundle, immutable)
//   /anything -> out/404.html        with a real 404 status
//
// Those paths are the static export's shape: `next build` with
// trailingSlash: false writes about.html rather than about/index.html, which is
// the file layout the Vite build this replaced used to produce.
//
//   node .arttmp/serve-out.mjs [port]
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const PORT = Number(process.argv[2] || 4180)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}

// The same redirect and rewrite rules the site ships with, read from the file
// Vercel reads. See the redirect handling in the request handler below.
const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))

// Read from vercel.json rather than written out here, for the same reason the
// redirects below are: a hand copied list is a list that goes stale. This one
// did, and the symptom was twenty content pages returning 404 on the local
// server while working perfectly in production.
const ROUTE_FILES = Object.fromEntries(vercel.rewrites.map((r) => [r.source, r.destination]))

function send(res, file, status = 200) {
  const ext = path.extname(file)
  let body
  try {
    body = readFileSync(file)
  } catch {
    // The file vanished between the existsSync check and the read, which means
    // a build is running: next build clears out/ before writing it back.
    // Without this the read throws, the throw escapes the request
    // handler, and Node tears the whole server down - so a build running
    // beside an audit does not just fail one request, it kills the server the
    // audit is talking to. It took a while to notice because the symptom is
    // the suites failing oddly against whatever else is on that port.
    res.writeHead(503, { 'Content-Type': 'text/plain', 'Retry-After': '2' })
    res.end('rebuilding')
    return
  }
  res.writeHead(status, {
    'Content-Type': TYPES[ext] ?? 'application/octet-stream',
    // Match Vercel: HTML is revalidated, hashed assets are immutable.
    //
    // `_next` is where Next puts the hashed bundle, and it carries a content
    // hash in the file name exactly as the old `assets/` directory did, so it
    // gets the immutable header. Without this branch it fell through to the
    // one hour default and the suite was measuring a cache policy the site does
    // not actually ship.
    'Cache-Control':
      ext === '.html'
        ? 'no-cache'
        : file.includes(`${path.sep}assets${path.sep}`) || file.includes(`${path.sep}_next${path.sep}`)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
  })
  res.end(body)
}

/** existsSync + isFile, without the throw if the path vanishes in between. */
function isFile(p) {
  try {
    return statSync(p).isFile()
  } catch {
    return false
  }
}

function handle(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  if (urlPath.length > 1) urlPath = urlPath.replace(/\/+$/, '')

  // Redirects first, before anything is served. These are read from
  // vercel.json rather than written out again here, because a local server
  // that disagrees with the edge is worse than no local server: a suite run
  // against it passes while production does something else entirely. That is
  // exactly what happened with the legacy paths - the edge 301s them, this
  // server used to fall through to the 404 document, and the difference only
  // showed up as a hydration error nobody was looking for.
  //
  // Rules carrying a `has` clause are host conditions (the www redirect) and
  // are skipped: there is only one host here.
  const rule = vercel.redirects.find((r) => !r.has && r.source === urlPath)
  if (rule) {
    res.writeHead(rule.permanent ? 301 : 302, { Location: rule.destination })
    res.end()
    return
  }

  // Real file first (assets, fonts, flags, robots.txt, sitemap.xml).
  const direct = path.join(OUT, urlPath)
  if (isFile(direct)) return send(res, direct)

  // Route rewrites.
  const routeFile = ROUTE_FILES[urlPath]
  if (routeFile) {
    const f = path.join(OUT, routeFile)
    if (existsSync(f)) return send(res, f)
  }

  // Home.
  if (urlPath === '' || urlPath === '/') return send(res, path.join(OUT, 'index.html'))

  // Everything else is a genuine 404 — with the prerendered 404 document and
  // a real 404 status, which is the whole point of not having an SPA fallback.
  const notFound = path.join(OUT, '404.html')
  if (existsSync(notFound)) return send(res, notFound, 404)
  res.writeHead(404, { 'Content-Type': 'text/plain' })
  res.end('404')
}

// A throw inside a request handler takes the whole server down, which is a
// much worse failure than a 500 for one request: the audit then fails against
// whatever else happens to be listening on that port, and reports another
// project's site as though it were this one.
createServer((req, res) => {
  try {
    handle(req, res)
  } catch (error) {
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' })
    res.end(`server error: ${error.message}`)
  }
}).listen(PORT, () => {
  console.log(`serving out/ on http://localhost:${PORT}`)
})
