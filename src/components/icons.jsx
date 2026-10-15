// Inline SVG icon set.
//
// Hand rolled rather than pulled from a library: the site uses under twenty
// glyphs, and an icon package would add a dependency and a bundle for the sake
// of them. Every icon draws on a 24 unit grid with a 1.8 stroke, so they sit
// together at the same optical weight.
//
// All of them are decorative. The meaning is always carried by the text beside
// them, so they are hidden from assistive technology rather than given a label
// that would just repeat the heading next to it.

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false',
}

const Svg = ({ children, size = 24, ...rest }) => (
  <svg {...base} width={size} height={size} {...rest}>
    {children}
  </svg>
)

/* ---------- Interface ---------- */

export const Menu = (p) => (
  <Svg {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </Svg>
)

export const Close = (p) => (
  <Svg {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
)

export const ChevronDown = (p) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
)

export const ArrowRight = (p) => (
  <Svg {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
)

export const Check = (p) => (
  <Svg {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Svg>
)

export const CheckCircle = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </Svg>
)

export const Alert = (p) => (
  <Svg {...p}>
    <path d="M10.3 4.3 2.6 17.5A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.5L13.7 4.3a1.8 1.8 0 0 0-3.4 0Z" />
    <path d="M12 9.5v4M12 17h.01" />
  </Svg>
)

export const Spinner = (p) => (
  <Svg {...p}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </Svg>
)

/* ---------- Trust strip ---------- */

export const Sliders = (p) => (
  <Svg {...p}>
    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h9M17 18h3" />
    <circle cx="16" cy="6" r="2" />
    <circle cx="10" cy="12" r="2" />
    <circle cx="15" cy="18" r="2" />
  </Svg>
)

export const Receipt = (p) => (
  <Svg {...p}>
    <path d="M5 3.5h14v17l-2.3-1.6-2.4 1.6-2.3-1.6L9.7 20.5 7.3 18.9 5 20.5z" />
    <path d="M9 8.5h6M9 12.5h6" />
  </Svg>
)

export const Lock = (p) => (
  <Svg {...p}>
    <rect x="4" y="10.5" width="16" height="10.5" rx="2.2" />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    <path d="M12 15v2" />
  </Svg>
)

export const Devices = (p) => (
  <Svg {...p}>
    <rect x="2.5" y="5" width="13" height="9.5" rx="1.6" />
    <path d="M6 18.5h6" />
    <rect x="17" y="9.5" width="4.5" height="9.5" rx="1.4" />
  </Svg>
)

/* ---------- Method ---------- */

export const Radar = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.4" />
    <path d="M12 12 19 6" />
  </Svg>
)

export const Target = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
  </Svg>
)

export const Scale = (p) => (
  <Svg {...p}>
    <path d="M12 4v16M7 20h10" />
    <path d="M4 9h16M4 9l-2.2 5.4a3.4 3.4 0 0 0 6.4 0Z" />
    <path d="M20 9l2.2 5.4a3.4 3.4 0 0 1-6.4 0Z" />
  </Svg>
)

export const Bolt = (p) => (
  <Svg {...p}>
    <path d="M13.2 2.5 4.8 13.4h6l-.9 8.1 8.4-10.9h-6z" />
  </Svg>
)

/* ---------- Coverage ---------- */

export const Coins = (p) => (
  <Svg {...p}>
    <ellipse cx="12" cy="6.6" rx="7" ry="3.1" />
    <path d="M5 6.6v4.4c0 1.7 3.1 3.1 7 3.1s7-1.4 7-3.1V6.6" />
    <path d="M5 11v4.4c0 1.7 3.1 3.1 7 3.1s7-1.4 7-3.1V11" />
  </Svg>
)

export const Exchange = (p) => (
  <Svg {...p}>
    <path d="M3 8h14M13 4l4 4-4 4" />
    <path d="M21 16H7M11 12l-4 4 4 4" />
  </Svg>
)

export const Bars = (p) => (
  <Svg {...p}>
    <path d="M4 20V11M9.3 20V5M14.7 20v-6.5M20 20V8.5" />
  </Svg>
)

export const Drop = (p) => (
  <Svg {...p}>
    <path d="M12 3.2s5.6 6 5.6 9.8a5.6 5.6 0 1 1-11.2 0C6.4 9.2 12 3.2 12 3.2Z" />
  </Svg>
)

export const Ingot = (p) => (
  <Svg {...p}>
    <path d="M6.4 6.5h11.2l3 11H3.4z" />
    <path d="M8.4 6.5 6.4 17.5M15.6 6.5l2 11" />
  </Svg>
)

export const Building = (p) => (
  <Svg {...p}>
    <path d="M4 20.5V5.5A1.5 1.5 0 0 1 5.5 4h7A1.5 1.5 0 0 1 14 5.5v15" />
    <path d="M14 9.5h4.5A1.5 1.5 0 0 1 20 11v9.5M2.5 20.5h19" />
    <path d="M7.2 8h3.6M7.2 11.5h3.6M7.2 15h3.6M16.8 13h1M16.8 16.5h1" />
  </Svg>
)

/* ---------- Footer and misc ---------- */

export const Shield = (p) => (
  <Svg {...p}>
    <path d="M12 3 5 5.8v5.6c0 4.3 2.9 7.6 7 9.6 4.1-2 7-5.3 7-9.6V5.8Z" />
    <path d="m9 12 2.2 2.2L15.4 10" />
  </Svg>
)

export const Clock = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5.3l3.4 2" />
  </Svg>
)

export const Chat = (p) => (
  <Svg {...p}>
    <path d="M20.5 12c0 4.1-3.8 7.4-8.5 7.4a10 10 0 0 1-2.7-.4L4.5 20.5l1.2-3.4A6.9 6.9 0 0 1 3.5 12C3.5 7.9 7.3 4.6 12 4.6s8.5 3.3 8.5 7.4Z" />
  </Svg>
)

export const Globe = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3.2 9.5h17.6M3.2 14.5h17.6" />
    <path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
  </Svg>
)

// Named lookup so data files can carry an icon by string, which keeps the copy
// file free of JSX.
export const ICONS = {
  alert: Alert,
  check: Check,
  sliders: Sliders,
  receipt: Receipt,
  lock: Lock,
  devices: Devices,
  radar: Radar,
  target: Target,
  scale: Scale,
  bolt: Bolt,
  coins: Coins,
  exchange: Exchange,
  bars: Bars,
  drop: Drop,
  ingot: Ingot,
  building: Building,
  shield: Shield,
  clock: Clock,
  chat: Chat,
  globe: Globe,
}
