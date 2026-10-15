import { BRAND, SITE } from '../data/site.js'
import { OG_HEIGHT, OG_IMAGE, OG_WIDTH, seo } from '../data/seo.js'

// =========================================================
// Route configuration -> Next.js Metadata
// =========================================================
// src/data/seo.js is unchanged from the Vite build and is still the single
// source for every tag on every route. This file is the adapter: it turns one of
// its entries into the object Next reads, so the two never disagree about what
// a page's title is.
//
// The Vite build wrote the head twice - once in scripts/build.mjs at build time
// and once in Seo.jsx at runtime - and the comment in seo.js says so. Next.js
// does both from this one function, which removes the way those two could drift.
// =========================================================

/**
 * The Metadata object for a route.
 *
 * Two routes are special and both are handled the way the old build handled
 * them: /thank-you and the 404 are noindex, carry NO canonical (a noindex and a
 * canonical are contradictory signals), and get no social tags at all - a card
 * pointing at a page that asks not to be shared is a card nobody should send.
 *
 * @param {keyof typeof seo} route
 */
export function metadataFor(route) {
  const conf = seo[route]
  if (!conf) throw new Error(`metadataFor: no seo config for route "${route}"`)

  // THE CANONICAL IS PASSED AS A PATH, not as the absolute URL seo.js holds,
  // and that is not cosmetic. Given the full URL for the homepage Next
  // normalises it and drops the trailing slash, writing
  // `https://bitzonexcylora-au.com` where seo.js and the sitemap both say
  // `https://bitzonexcylora-au.com/`. The site's own definition of its homepage
  // address is the one with the slash, and a canonical that disagrees with the
  // sitemap is the one thing a canonical exists to prevent. A path resolves
  // against metadataBase and keeps the slash.
  const canonicalPath = conf.canonical ? conf.canonical.replace(SITE, '') || '/' : null

  /** @type {import('next').Metadata} */
  const meta = {
    title: conf.title,
    description: conf.description,
    keywords: conf.keywords,
    alternates: canonicalPath ? { canonical: canonicalPath } : undefined,
    openGraph: undefined,
    twitter: undefined,
    robots: undefined,
  }

  // Next takes a string or an object here. The site's configs carry the string
  // the built meta tag used, so it is passed through rather than parsed and
  // rebuilt - a tag that goes out verbatim cannot be got subtly wrong.
  if (conf.robots) meta.robots = conf.robots

  if (!conf.noSocial) {
    meta.openGraph = {
      siteName: BRAND,
      title: conf.title,
      description: conf.description,
      // Absolute here rather than a path: og:url is read by scrapers that have
      // no base to resolve a relative value against, and Next passes it through
      // unchanged rather than normalising it the way it does a canonical.
      url: conf.canonical || `${SITE}/`,
      images: [
        {
          url: OG_IMAGE,
          width: Number(OG_WIDTH),
          height: Number(OG_HEIGHT),
          alt: conf.ogImageAlt,
          type: 'image/png',
        },
      ],
      type: 'website',
      locale: 'en_AU',
    }

    meta.twitter = {
      card: 'summary_large_image',
      title: conf.title,
      description: conf.description,
      images: [OG_IMAGE],
    }
  }

  return meta
}

/**
 * The JSON-LD blocks for a route, as plain objects.
 *
 * Rendered by <JsonLd> in the page rather than pushed into the head from a
 * client script, so the structured data is in the HTML the server sends. That
 * is the difference that matters to a crawler: a script that runs after
 * hydration is a script that may not run at all.
 */
export function jsonLdFor(route) {
  const conf = seo[route]
  if (!conf) throw new Error(`jsonLdFor: no seo config for route "${route}"`)
  return conf.schema || []
}
