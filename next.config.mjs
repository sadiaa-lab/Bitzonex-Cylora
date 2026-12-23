/** @type {import('next').NextConfig} */
const nextConfig = {
  // STATIC EXPORT. Every route is prerendered to HTML at build time and the
  // output is plain files, exactly as the Vite build produced. Nothing runs on a
  // server: this site is eleven marketing pages and a form that posts to an
  // external relay, and it has no use for SSR, ISR or route handlers.
  //
  // It also keeps the two things that are contractual rather than stylistic. The
  // 404 is a real page served with a real 404 status rather than an SPA fallback
  // returning the homepage at 200, and the audit suites read the built files off
  // disk, which they cannot do against a running server.
  output: 'export',

  // NO TRAILING SLASH, and it is not a preference.
  //
  // With `trailingSlash: true` Next writes `about/index.html` - the same file
  // layout the Vite build produced - and it also rewrites the canonical and
  // og:url to `https://bitzonexcylora-au.com/about/`. That trailing slash does
  // not match anything else on the site: the sitemap lists `/about`, every
  // internal link points at `/about`, and vercel.json's rewrites are written
  // for `/about`. The result was a page telling a crawler its address was
  // `/about/` while the sitemap told it `/about`, which is the one thing a
  // canonical exists to prevent.
  //
  // False keeps the canonical exactly as src/data/seo.js has always defined it
  // and keeps every URL on the site unchanged. The cost is that the export
  // writes `about.html` rather than `about/index.html`, which is one line in
  // vercel.json's rewrites and one in the audit's route scan.
  trailingSlash: false,

  // next/image does nothing useful in a static export - it needs a server to
  // resize on demand - and this site does not use it. Every photograph is a plain
  // <img> pointing at a file the image script already sized.
  images: { unoptimized: true },

  // THE STYLESHEET IS INLINED INTO EVERY PAGE, which is what the Vite build did
  // and what Next stopped doing when the site moved. Lighthouse flagged the
  // 12 KiB linked stylesheet as a render-blocking request costing about 150ms,
  // because the browser has to fetch it before it can paint anything.
  //
  // Inlining trades that for bytes: the CSS is repeated in each of the twelve
  // prerendered documents instead of being fetched once and cached. On a site
  // this size, where a visitor typically reads one page, the request is the
  // worse half of the trade. On a site with hundreds of pages it would not be.
  //
  // It is still experimental in Next, which is why the audit asserts the CSS
  // actually shipped rather than trusting this flag - see the stylesheet checks
  // in .arttmp/verify-ssg.mjs, which now read the inlined block.
  //
  // agentUpgrade records the security upgrade path taken on 2026-12-23
  // (16.4.1 -> 16.5.3, the published security advisory fix).
  //
  // reactCompiler: the compiler inlines memoisation and trims the React
  // runtime, which is the one part of the client bundle this site can shed
  // without dropping hydration (the form and the menus need it).
  experimental: { inlineCss: true, agentUpgrade: 'security', reactCompiler: true },
}

export default nextConfig
