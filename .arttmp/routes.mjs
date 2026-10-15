// The route list, read off the build output.
//
// Under Vite this was an import of src/routes.js, a hand written array that the
// client router, the prerender entry and the build all read. Next.js does not
// have such a file - routes are folders under app/ - so the five suites that
// need the list now derive it from what was actually built.
//
// That is a better source than the array was. The old array could disagree with
// the app, and the failure was silent: a route added to the array but not to the
// app prerendered an empty page, and a route added to the app but not the array
// was simply never checked. Scanning out/ cannot disagree with out/.
//
// Exclusions, and both are Next internals rather than pages of this site:
//
//   * _not-found is the directory Next uses for its internal not-found route.
//     It renders the same component as 404.html.
//   * the 404 directory is written alongside 404.html by the export and contains
//     the same document. The 404 route is taken from 404.html, which is the file
//     a host actually serves for an unknown path.
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const OUT = path.join(ROOT, 'out')

/**
 * Route key -> file inside out/, the same shape the suites already expect.
 *
 * A ROUTE IS A .html FILE AT THE ROOT OF OUT/, named after the route. That is
 * what the export writes with `trailingSlash: false`: index.html, about.html,
 * thank-you.html. The Vite build wrote about/index.html instead, which is the
 * only difference and the reason this function changed.
 *
 * Reading the file names rather than the directory names also filters the
 * assets by itself. Next copies public/ into out/ alongside the pages, so a bare
 * directory listing picks up flags/ and images/ as routes called "flags" and
 * "images", and a suite that then asserts every route has a title fails on a
 * folder of SVG flags.
 *
 * `_not-found` is Next's internal not-found route. It renders the same component
 * as 404.html, and only 404.html is listed, because that is the file a host
 * serves for an unknown path.
 */
export function outputMap() {
  const map = { home: 'index.html' }
  for (const entry of readdirSync(OUT, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    const name = entry.name.replace(/\.html$/, '')
    if (name === 'index' || name === '404' || name === '_not-found') continue
    map[name] = entry.name
  }
  if (existsSync(path.join(OUT, '404.html'))) map['404'] = '404.html'
  return map
}

/** The route keys, with the homepage first and the 404 last. */
export function allRoutes() {
  const keys = Object.keys(outputMap()).filter((k) => k !== 'home' && k !== '404')
  keys.sort()
  return ['home', ...keys, '404']
}

/** The route keys that are meant to be indexed. */
export function indexableRoutes() {
  return allRoutes().filter((r) => r !== '404' && r !== 'thank-you')
}

export const ALL_ROUTES = allRoutes()
export const INDEXABLE_ROUTES = indexableRoutes()
