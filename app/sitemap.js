import { SITE, seo } from '../src/data/seo.js'

// =========================================================
// sitemap.xml
// =========================================================
// Built from the same src/data/seo.js the pages are built from, which is what
// the Vite build did in its step five and for the same reason: a route can
// never be missing from the sitemap, or present in it while carrying noindex.
//
// Two things are filtered out on purpose and both were filtered by the old
// build too:
//
//   * /thank-you, which is noindex. A sitemap that lists a page asking not to be
//     indexed is a contradiction a crawler resolves by ignoring the page.
//   * the 404, which is not a URL anyone should be sent to.
//
// robots.txt is NOT generated here. It is a static file in public/, which Next
// serves as-is, and it stays one because it carries a comment explaining why
// /thank-you is deliberately absent from its Disallow list. A generated file
// cannot hold that comment, and the reasoning is worth more than the script.

export const dynamic = 'force-static'

export default function sitemap() {
  const today = new Date()

  return Object.entries(seo)
    .filter(
      ([route, conf]) => route !== '404' && route !== 'thank-you' && conf.robots.includes('index'),
    )
    .map(([, conf]) => ({
      url: conf.canonical || `${SITE}/`,
      lastModified: today,
    }))
}
