import { useEffect } from 'react'
import { OG_HEIGHT, OG_IMAGE, OG_WIDTH, SITE, seo } from '../data/seo.js'
import { BRAND } from '../data/site.js'

/**
 * Per route head management.
 *
 * Syncs <title>, description, keywords, robots, canonical, the Open Graph and
 * Twitter tags and the JSON-LD into document.head. Written imperatively rather
 * than with a helmet library: it is a few dozen lines, it adds no dependency,
 * and there is exactly one place that writes these tags.
 *
 * index.html ships the homepage defaults statically. This component finds
 * those existing elements and updates them in place, so nothing is duplicated
 * and the head a hydrated page ends up with is the same one scripts/build.mjs
 * wrote into the prerendered file.
 */
const upsertMeta = (attr, name, content) => {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const removeMeta = (attr, name) => {
  document.head.querySelector(`meta[${attr}="${name}"]`)?.remove()
}

export default function Seo({ route }) {
  useEffect(() => {
    const conf = seo[route] || seo['404']

    let title = document.head.querySelector('title')
    if (!title) {
      title = document.createElement('title')
      document.head.appendChild(title)
    }
    title.textContent = conf.title

    upsertMeta('name', 'description', conf.description)
    if (conf.keywords) upsertMeta('name', 'keywords', conf.keywords)
    else removeMeta('name', 'keywords')
    upsertMeta('name', 'robots', conf.robots)

    // The canonical has to be removed, not merely left alone, on the routes
    // that do not have one. /thank-you and the 404 both carry noindex, and a
    // canonical pointing at them would contradict it.
    let link = document.head.querySelector('link[rel="canonical"]')
    if (conf.canonical) {
      if (!link) {
        link = document.createElement('link')
        link.rel = 'canonical'
        document.head.appendChild(link)
      }
      link.href = conf.canonical
    } else if (link) {
      link.remove()
    }

    // Social cards are omitted entirely on the noindex pages rather than
    // pointing at a page that asks not to be shared.
    if (conf.noSocial) {
      ;[
        'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image',
        'og:image:alt', 'og:image:width', 'og:image:height', 'og:image:type',
        'og:type', 'og:locale',
      ].forEach((k) => removeMeta('property', k))
      ;['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'].forEach((k) =>
        removeMeta('name', k),
      )
    } else {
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
      Object.entries(og).forEach(([k, v]) => upsertMeta('property', k, v))

      const twitter = {
        'twitter:card': 'summary_large_image',
        'twitter:title': conf.title,
        'twitter:description': conf.description,
        'twitter:image': OG_IMAGE,
      }
      Object.entries(twitter).forEach(([k, v]) => upsertMeta('name', k, v))
    }

    // JSON-LD is replaced wholesale per route. Leaving the previous page's
    // blocks behind is how a site ends up telling Google it has two FAQ pages.
    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove())
    ;(conf.schema || []).forEach((data) => {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.dataset.seoJsonld = 'true'
      s.textContent = JSON.stringify(data)
      document.head.appendChild(s)
    })
  }, [route])

  return null
}
