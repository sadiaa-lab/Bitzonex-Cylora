'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import useReveal from '../hooks/useReveal.js'

// =========================================================
// The behaviour the old hand rolled router carried
// =========================================================
// Under Vite this site had its own router in App.jsx: a route table, a
// popstate listener, and one delegated click handler that did three jobs. Next
// takes over the routing, but two of those three jobs are this site's own
// behaviour rather than routing, and they have to survive the move:
//
//   1. `data-scroll` links. A call to action carries a clean href plus a
//      data-scroll target, so the URL bar and the hover preview stay free of
//      fragments. Clicked from another page it has to go home first and then
//      scroll, because the section only exists on the homepage.
//
//   2. Navigation without a full page load. The markup uses plain <a href>
//      rather than next/link, because it is the same markup the Vite build
//      rendered and swapping 40 anchors for a component is a change to every
//      file for no behaviour. Plain anchors get a full document load in Next,
//      which is slower and loses the scroll position handling, so the click is
//      intercepted and handed to the router instead.
//
//   3. The scroll reveal. It re-runs per route, and the route is now the
//      pathname rather than a key from a state atom.
//
// External links, mail and phone links and plain fragments are left entirely
// alone, which is the same rule the old handler used - the browser knows what
// to do with them and intercepting one would be a bug.
//
// This renders nothing. It is mounted in the root layout so it is present on
// every page.
// =========================================================

export default function Shell() {
  const pathname = usePathname()
  const router = useRouter()

  useReveal(pathname)

  useEffect(() => {
    const onClick = (event) => {
      // A modified click is a new tab, a download or a middle click, and none
      // of those is a route change.
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
        return
      }

      const anchor = event.target.closest?.('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href) return

      // A section link. Home first if this is not the homepage, then scroll.
      const scrollTo = anchor.getAttribute('data-scroll')
      if (scrollTo) {
        event.preventDefault()
        const run = () => {
          if (scrollTo === '#top') window.scrollTo({ top: 0, behavior: 'smooth' })
          else document.querySelector(scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        if (pathname === '/') run()
        else {
          router.push('/')
          // A beat for the homepage to render before scrolling to a section
          // that does not exist yet.
          setTimeout(run, 120)
        }
        return
      }

      // A plain fragment, e.g. the skip link.
      if (href.startsWith('#')) {
        if (href === '#') event.preventDefault()
        return
      }

      // Anything the browser handles better than we do.
      if (/^(https?:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) return
      if (!href.startsWith('/')) return

      // An internal link. Hand it to the router rather than letting the
      // document reload.
      event.preventDefault()

      const target = href.replace(/\/+$/, '') || '/'
      const here = pathname.replace(/\/+$/, '') || '/'

      if (target === here) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      router.push(href)
      window.scrollTo(0, 0)
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [pathname, router])

  return null
}
