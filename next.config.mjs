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
}

export default nextConfig
