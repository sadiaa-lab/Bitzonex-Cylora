import { metadataFor } from '../src/lib/metadata.js'
import NotFound from '../src/components/NotFound.jsx'

// =========================================================
// The 404
// =========================================================
// THE THING THAT MATTERS HERE IS THE STATUS CODE. Under Vite this was a hand
// written dist/404.html plus a vercel.json rewrite, because a static host will
// happily serve an SPA fallback that returns the homepage at HTTP 200, and a
// 404 that answers 200 tells a crawler every mistyped URL is a real page. The
// file and the rewrite both existed to stop that happening.
//
// Next.js does it natively: not-found.jsx is rendered with a real 404 status for
// any path that matches no route, and with `output: 'export'` it is written to
// out/404.html as well. The vercel.json rewrite for it is gone and nothing
// replaced it, because nothing needs to.
//
// The copy comes from the same src/data/pages.js entry as before, and the
// metadata comes from the same src/data/seo.js entry - which is the one that
// carries `noindex, nofollow` and no canonical, because a 404 has no canonical
// URL to point at.
// =========================================================

export const metadata = metadataFor('404')

export default function NotFoundPage() {
  return <NotFound />
}
