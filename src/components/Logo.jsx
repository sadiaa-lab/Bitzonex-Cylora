import { BRAND_LEAD, BRAND_TAIL } from '../data/site.js'

// The Bitzonex Cylora mark: a ring with a gap, and the accent carried as a
// signal dot sitting in that gap.
//
// The name gave the shape. "Cylora" is the half of the wordmark that suggests
// a circle, and a ring is also the honest picture of what the product claims to
// do: something that goes round continuously and never stops. The gap and the
// dot are what stop it reading as a loading spinner. A closed ring on a
// software page reads as "still working"; a ring with a marker in it reads as
// a reading being taken, which is the thing this platform actually does.
//
// It is drawn as strokes rather than as a letterform so it renders identically
// everywhere, including in the OG card rasteriser, which cannot reach the
// page's webfont.
//
// The same geometry is used by public/favicon.svg, by the data URI icon in
// index.html and by scripts/make-images.mjs, so all four stay recognisably the
// same mark. Change one, change all four.
//
// The tile values are the --brand ramp in src/index.css and the dot is
// amber-300. They are literals rather than var() lookups because an SVG
// gradient cannot read a custom property in every renderer this mark has to
// survive, including the one librsvg uses to rasterise the OG card.

const TILE_FROM = '#1b7291'
const TILE_MID = '#0d5a77'
const TILE_TO = '#052c3c'
const ACCENT = '#fdba74'

/**
 * The ring, at 32 units, sized to be legible at 16px.
 *
 * 2 pi r for the r=8 ring is 50.27. A dash of 41.9 leaves a gap of 8.4, which
 * is about 60 degrees, and the whole ring is turned by -108 degrees so that gap
 * sits at the top right rather than starting at three o'clock, which is where
 * every progress spinner puts it.
 */
export function LogoMark({ size = 34 }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="logo__mark"
    >
      <defs>
        <linearGradient id="cyloraTile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={TILE_FROM} />
          <stop offset="0.55" stopColor={TILE_MID} />
          <stop offset="1" stopColor={TILE_TO} />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#cyloraTile)" />
      <circle
        cx="16"
        cy="16"
        r="8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeDasharray="41.9 8.4"
        transform="rotate(-108 16 16)"
      />
      <circle cx="24.7" cy="9.2" r="2.1" fill={ACCENT} />
    </svg>
  )
}

export default function Logo({ size = 34, showText = true }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      {showText ? (
        <span className="logo__text">
          {BRAND_LEAD} <span className="logo__text-accent">{BRAND_TAIL}</span>
        </span>
      ) : null}
    </span>
  )
}
