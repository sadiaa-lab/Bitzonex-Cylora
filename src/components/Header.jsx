'use client'

import { useEffect, useState } from 'react'
import { BRAND, NAV } from '../data/site.js'
import Logo from './Logo.jsx'
import { usePathname } from 'next/navigation'
import { Close, Menu } from './icons.jsx'

/**
 * Site header.
 *
 * Links that point at a homepage section carry a clean href plus a `data-scroll`
 * target rather than a "#section" href. That keeps the URL bar and the hover
 * preview free of fragments, and it lets App.jsx send a visitor home first when
 * they click one from /about or /faq, where the section does not exist.
 */
export default function Header() {
  // The active route comes from the pathname rather than a prop. Under Vite the
  // route was a piece of state that App.jsx held and passed down, because the
  // router was this site's own; Next owns it now, and usePathname reads it.
  //
  // The trailing slash is trimmed because the export is configured with
  // trailingSlash: true, so the pathname for the About page arrives as
  // "/about/" and an exact comparison against "/about" would mark nothing as
  // current on any page but the homepage.
  const pathname = (usePathname() || '/').replace(/\/+$/, '') || '/'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // A solid header once the page has moved, transparent over the hero.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the panel on Escape, and on a click anywhere outside it. The panel is
  // a dropdown inside the sticky header rather than a full screen overlay, so
  // there is no scrim to catch a tap and an outside click is the thing a
  // visitor will actually try.
  useEffect(() => {
    if (!open) return undefined

    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (event) => {
      if (!event.target.closest?.('.site-header')) setOpen(false)
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  // A route change is a navigation. Leaving the panel open over the new page
  // would be a menu nobody asked for.
  useEffect(() => setOpen(false), [pathname])

  const isActive = (item) => (item.href === '/' ? pathname === '/' : item.href === pathname)

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <a className="site-header__brand" href="/" aria-label={`${BRAND} home`}>
          <Logo />
        </a>

        <nav className="site-nav" aria-label="Main">
          <ul>
            {NAV.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  {...(item.scroll ? { 'data-scroll': item.scroll } : {})}
                  aria-current={isActive(item) ? 'page' : undefined}
                  className={isActive(item) ? 'is-active' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <a className="btn btn--primary btn--sm site-header__cta" href="/" data-scroll="#register">
            Create Account
          </a>
          <button
            type="button"
            className="icon-btn site-header__toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Always in the DOM and hidden with CSS. Mounting it on demand would
          move focus to nowhere when it opens, and the aria-controls above
          would point at an element that does not exist. */}
      <div id="mobile-nav" className={`mobile-nav${open ? ' is-open' : ''}`} hidden={!open}>
        {/* Inside a container, so the links line up with the logo above them
            and the page content below. */}
        <div className="container">
          <nav aria-label="Mobile">
            <ul>
              {NAV.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.scroll ? { 'data-scroll': item.scroll } : {})}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a
            className="btn btn--primary btn--block"
            href="/"
            data-scroll="#register"
            onClick={() => setOpen(false)}
          >
            Create Your Free Account
          </a>
        </div>
      </div>
    </header>
  )
}
