// Build time SSG entry.
//
// Compiled by `vite build --ssr` into .ssr-dist/, then executed by build.mjs
// in Node. For each route it renders the exact same React tree the browser
// would produce (renderRoute from src/renderRoute.jsx) to static markup, so
// the baked HTML hydrates without a mismatch.
//
// renderRoute deliberately bypasses <App/>, which reads location.pathname
// during render and therefore cannot run in Node at all.
import { renderToString } from 'react-dom/server'
import { renderRoute } from '../src/renderRoute.jsx'
import { ALL_ROUTES } from '../src/routes.js'

const ROUTES = ALL_ROUTES

export default function prerender() {
  const pages = {}
  for (const route of ROUTES) {
    pages[route] = renderToString(renderRoute(route))
  }
  return pages
}
