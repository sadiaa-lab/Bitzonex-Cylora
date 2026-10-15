import { useEffect, useState } from 'react'
import useReveal from './hooks/useReveal.js'
import { renderRoute } from './renderRoute.jsx'
import { INDEXABLE_ROUTES } from './routes.js'

// =========================================================
// Routing
// =========================================================
// Clean paths, no hash routing: "/" is home, "/about" is About, and anything
// that is not a known route renders the 404 page. Section anchors such as
// #register are handled as in-page scrolls that keep the URL free of
// fragments.
//
// This is a small hand rolled router rather than react-router, because the
// site has eight routes and one of them (404) has to be served as a real
// static file with a real 404 status. A client side router would not change
// what Vercel serves for an unknown path anyway.
// =========================================================

const KNOWN_ROUTES = INDEXABLE_ROUTES.filter((r) => r !== 'home')

// A path that used to exist and no longer does belongs in the 301 rules in
// vercel.json, not here. Handling a legacy path in this file by rendering the
// homepage for it looks harmless and is not: the edge serves 404.html for any
// path it has no rewrite for, so a cold load gets the 404 document, React then
// hydrates the homepage onto it, throws a mismatch, and re-renders the whole
// page on the client. A visitor sees the 404 flash and a crawler gets a 404
// status for a URL that had merely moved.
const getRoute = (path = location.pathname) => {
  const clean = path.split('?')[0].split('#')[0].replace(/\/+$/, '')
  if (!clean || clean === '/') return 'home'
  const first = clean.slice(1).toLowerCase()
  return KNOWN_ROUTES.includes(first) ? first : '404'
}

export default function App() {
  const [route, setRoute] = useState(getRoute)
  useReveal(route)

  // Back and forward between pushState entries.
  useEffect(() => {
    const onPop = () => {
      const next = getRoute()
      setRoute(next)
      if (next !== 'home') window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // One delegated click handler for every internal link on the page.
  useEffect(() => {
    const onClick = (event) => {
      // Let modified clicks through: a new tab or a download is not a route
      // change and should behave the way the browser wants.
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
        return
      }

      const anchor = event.target.closest?.('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href) return

      // Links carrying data-scroll point at a homepage section but keep a
      // clean href. Clicked from another route they go home first, because
      // those sections only exist on the homepage.
      const scrollTo = anchor.getAttribute('data-scroll')
      if (scrollTo) {
        event.preventDefault()
        const run = () => {
          if (scrollTo === '#top') window.scrollTo({ top: 0, behavior: 'smooth' })
          else document.querySelector(scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        if (route === 'home') run()
        else {
          history.pushState(null, '', '/')
          setRoute('home')
          // A beat for the homepage to render before scrolling to a section
          // that does not exist yet.
          setTimeout(run, 120)
        }
        return
      }

      // A plain fragment link, e.g. the skip link.
      if (href.startsWith('#')) {
        if (href === '#') {
          event.preventDefault()
          return
        }
        return
      }

      // External links, mail and phone links are left entirely alone.
      if (/^(https?:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) return

      if (!href.startsWith('/')) return

      const next = getRoute(href)

      event.preventDefault()
      if (next === route) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      history.pushState(null, '', href)
      setRoute(next)
      window.scrollTo(0, 0)
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [route])

  return renderRoute(route)
}
