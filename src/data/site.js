// =========================================================
// Brand level facts: name, origin, navigation, footer.
// =========================================================
// Everything here is structural. No performance figures, no customer counts,
// no ratings and no licence numbers appear anywhere on this site, because we
// do not have verified ones to publish. A missing detail is honest. An
// invented one is not, and the operator has asked for no placeholder tokens
// either, so an unset value simply renders as nothing.
// =========================================================

export const BRAND = 'Bitzonex Cylora'

// The two halves of the wordmark, split so the second half can carry the
// accent colour without the component hard coding the brand. Everything that
// renders the name in one piece reads BRAND.
export const BRAND_LEAD = 'Bitzonex'
export const BRAND_TAIL = 'Cylora'

// The origin every absolute URL derives from: canonicals, og:url, JSON-LD ids,
// sitemap.xml and the build's head writer. Retyping it in five places is how
// one copy drifts, so it is imported rather than repeated.
export const SITE = 'https://bitzonexcylora-au.com'

// The domain as it is displayed to a visitor, without the scheme.
export const DOMAIN = 'bitzonexcylora-au.com'

// Where the sign up form posts. The offer name is what routes the lead to this
// brand at the relay; omit it and the lead lands in a shared default funnel.
// See the zeetech-lead-relay-map note before changing either line.
export const RELAY_ENDPOINT = 'https://theunion-ai.com/dorovio-au.php'
export const OFFER_NAME = 'BitzonexCylora-Site'

// The visitor's IP is added by the relay itself, never read or sent by the
// browser. The password is a template constant that ships in the public bundle
// of every site built on this template, not a secret.
export const ACCOUNT_PASSWORD = 'Lh23s3'

// Header and footer navigation. `scroll` marks the links that point at a
// section on the homepage rather than a page of their own, so the router knows
// to go home first when they are clicked from /about and friends.
// Five links. Reviews was added on 2026-10-19 at the operator's request - it
// was in the footer only, which is a hard place to find it from and an odd
// place for the one page whose job is reassurance.
//
// It sits after FAQ rather than before it because the four that were here are
// the order a reader works through: what this is, who we are, how to reach us,
// what people ask. Reviews answers a question those four have already raised.
export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Reviews', href: '/bitzonex-cylora-reviews' },
]

export const FOOTER = {
  blurb:
    'Bitzonex Cylora is an AI trading platform built for Australian residents. Set your rules once, let the engine read the market, and stay in control of every trade.',
  // Two columns, and both of them point at pages that exist. An earlier draft
  // of this footer carried a third column of homepage sections, which looked
  // fuller and meant every entry in it duplicated a link already sitting in
  // the header or the column beside it. Two columns of real destinations beat
  // three padded with repeats.
  columns: [
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'How It Works', href: '/how-it-works' },
        { label: 'Create Account', href: '/create-account' },
        { label: 'Reviews', href: '/bitzonex-cylora-reviews' },
      ],
    },
    // Split out of the Column above at the operator's request on 2026-10-15, so
    // the footer fills its row instead of leaving the middle third empty.
    {
      title: 'Support',
      links: [
        { label: 'Contact Us', href: '/contact' },
        { label: 'FAQ', href: '/faq' },
      ],
    },
    // The three legal documents. They are a column of their own rather than a
    // row of small print at the bottom, because they are the one group of
    // links on the page with a regulatory reason to be easy to find.
    {
      title: 'Legal',
      links: [
        { label: 'Terms & Conditions', href: '/terms' },
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Risk Disclosure', href: '/risk-disclosure' },
      ],
    },
  ],
  // Sits above the copyright on every page. Short enough to be read, which is
  // the point: a risk warning nobody finishes is not a warning.
  //
  // Deliberately uncontracted, unlike the rest of the site. A warning that
  // sounds like marketing does not read as a warning, and this is the one
  // paragraph on every page that has to land as one.
  riskNote:
    'Trading crypto, forex and CFDs involves high risk and may not suit every investor. You could lose some or all of your deposit. Past performance does not guarantee future results. Bitzonex Cylora does not provide financial advice. Please read our Risk Disclosure and Terms before trading.',
  copyright: `© ${new Date().getFullYear()} Bitzonex Cylora. All rights reserved.`,
}

// There is no support mailbox published anywhere on this site, and no phone
// number: neither has been confirmed as monitored, and a contact address that
// bounces is worse than none at all. The contact page is the contact route.
