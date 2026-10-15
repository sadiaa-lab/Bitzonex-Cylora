// Renders public/og-image.png (1200x630), public/apple-touch-icon.png and
// public/favicon.svg.
//
// Generated rather than hand drawn, so the palette and the mark stay tied to
// the design tokens. Change the accent in src/index.css, re-run `npm run
// images`, and the card follows. Output is committed; this is not part of
// `npm run build`, because a build that rasterises images is a build that
// needs a font and a rasteriser installed to produce a text file.
//
//   npm run images
//
// THE CARD IS LIGHT, like the site. Almost every trading card in a social feed
// is a dark chart on a dark background, and a light one reads as a different
// kind of company before a word of it has been read. It is not white, though:
// a pure white card disappears against a white timeline, so the ground is the
// canvas colour with a soft brand wash behind the mark.
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'public')

// Mirrors the tokens in src/index.css. Kept in step by hand: this script runs
// rarely, and a stale hex here is obvious the moment the card is looked at.
//
// The card is a committed asset rather than something the page renders, so it
// cannot read the custom properties. If the palette moves, this moves with it
// and `npm run images` redraws all three files.
const CANVAS = '#f5fafc'
const WASH = '#d5ebf2' // brand-100, the soft shape behind the mark
const BRAND_500 = '#1b7291' // the wordmark's second half, 5.44:1 on the canvas
const BRAND_600 = '#0d5a77'
const BRAND_900 = '#052c3c' // the headline, 14.7:1 on the canvas
const BRAND_950 = '#031e29'
const AMBER_400 = '#fb923c'
const AMBER_500 = '#f97316'
const AMBER_700 = '#b4460c' // small print in the accent, 5.2:1 on the canvas
const SLATE = '#45606c'

// The site sets body copy in Inter, but this SVG is rasterised by librsvg,
// which can only reach fonts installed on the machine rather than any webfont
// the page loads. A system sans is the closest reliable thing. The card is a
// static asset, so the palette and the layout matter more than an exact match.
const SANS = 'Helvetica, Arial, sans-serif'

// The Cylora ring, drawn at 32 units to match LogoMark, public/favicon.svg and
// the data URI icon in index.html.
const MARK = (fill = BRAND_600) => `
    <rect width="32" height="32" rx="9" fill="${fill}"/>
    <circle cx="16" cy="16" r="8" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="41.9 8.4" transform="rotate(-108 16 16)"/>
    <circle cx="24.7" cy="9.2" r="2.1" fill="${AMBER_400}"/>`

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="wash" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${WASH}"/>
      <stop offset="1" stop-color="${WASH}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="${CANVAS}"/>

  <!-- A soft brand disc behind the mark. It does the job the dark card did
       with a gradient, without turning the card into a night mode screenshot. -->
  <circle cx="1010" cy="118" r="400" fill="url(#wash)"/>

  <!-- No grid on this card, unlike the sibling template's. Five rules across a
       630px card land on the headline and read as rasteriser artefacts rather
       than as texture. The wash disc does the same job without cutting through
       the type. -->

  <!-- Accent rule along the top, the same device the site uses on the strip. -->
  <rect x="0" y="0" width="1200" height="6" fill="${AMBER_500}"/>

  <!-- The mark, drawn at 2x from the 32 unit source geometry. -->
  <g transform="translate(88 74) scale(2)">
    ${MARK()}
  </g>

  <!-- A tspan and not a span: librsvg drops an HTML span inside SVG text
       entirely, which silently renders half a wordmark.
       The gap between the two words is an explicit dx rather than a space,
       because SVG collapses a leading space inside a tspan and the wordmark
       rendered as "BitzonexCylora" the first time. -->
  <text x="88" y="300" font-family="${SANS}" font-size="82" font-weight="700" fill="${BRAND_900}" letter-spacing="-2.5">Bitzonex<tspan fill="${BRAND_500}" dx="18">Cylora</tspan></text>

  <text x="88" y="366" font-family="${SANS}" font-size="33" font-weight="400" fill="${SLATE}" letter-spacing="-0.5">An AI trading platform built for Australians.</text>

  <text x="88" y="420" font-family="${SANS}" font-size="33" font-weight="400" fill="${SLATE}" letter-spacing="-0.5">Set your rules. It reads the market.</text>

  <rect x="88" y="484" width="120" height="5" rx="2.5" fill="${AMBER_500}"/>

  <text x="88" y="556" font-family="${SANS}" font-size="27" font-weight="600" fill="${AMBER_700}">bitzonexcylora-au.com</text>
</svg>
`

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <defs>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BRAND_500}"/>
      <stop offset="0.55" stop-color="${BRAND_600}"/>
      <stop offset="1" stop-color="${BRAND_900}"/>
    </linearGradient>
  </defs>
  <rect width="180" height="180" fill="${BRAND_950}"/>
  <g transform="translate(26 26) scale(4)">
    <rect width="32" height="32" rx="9" fill="url(#tile)"/>
    <circle cx="16" cy="16" r="8" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="41.9 8.4" transform="rotate(-108 16 16)"/>
    <circle cx="24.7" cy="9.2" r="2.1" fill="${AMBER_400}"/>
  </g>
</svg>
`

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BRAND_500}"/>
      <stop offset="0.55" stop-color="${BRAND_600}"/>
      <stop offset="1" stop-color="${BRAND_900}"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="9" fill="url(#g)"/>
  <circle cx="16" cy="16" r="8" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="41.9 8.4" transform="rotate(-108 16 16)"/>
  <circle cx="24.7" cy="9.2" r="2.1" fill="${AMBER_400}"/>
</svg>
`

mkdirSync(OUT, { recursive: true })

await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'og-image.png'))
await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toFile(path.join(OUT, 'apple-touch-icon.png'))
writeFileSync(path.join(OUT, 'favicon.svg'), faviconSvg)

console.log('wrote og-image.png, apple-touch-icon.png, favicon.svg')
console.log('check the OG card by eye before shipping it: public/og-image.png')
console.log(`palette used: ${BRAND_600} brand, ${AMBER_500} accent, ${AMBER_400} mark dot`)
