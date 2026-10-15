import { jsonLdFor } from '../lib/metadata.js'

// =========================================================
// Structured data
// =========================================================
// Rendered into the page rather than pushed into the head from a client script.
// Under Vite the head was written twice - once by scripts/build.mjs at build
// time and once by Seo.jsx after hydration - and the two had to be kept in step
// by hand. Here it is one render, on the server, in the HTML the crawler is
// actually sent.
//
// `<` is escaped because a JSON-LD block is script content: a description
// containing "</script>" would end the block early and leave the rest of the
// object as text on the page. Next escapes the common case; this does not rely
// on it.
//
// The marker attribute `data-seo-jsonld` is what .arttmp suites select on to
// count the blocks, so it is carried over unchanged from the Vite build rather
// than dropped as a Vite artefact.
// =========================================================

export default function JsonLd({ route }) {
  const blocks = jsonLdFor(route)
  if (!blocks.length) return null

  return blocks.map((block, i) => (
    <script
      key={i}
      type="application/ld+json"
      data-seo-jsonld="true"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, '\\u003c') }}
    />
  ))
}
