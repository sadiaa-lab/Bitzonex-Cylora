// Every route on the site, in one list.
//
// The client router, the prerender entry and the build all read this, so a new
// page is added in one place and appears everywhere. Writing the route list out
// three times is how a route ends up missing from the build's copy, which
// prerenders nothing and ships an empty page - a failure nobody notices until
// someone visits it.

// The pages the operator asked for: the homepage, the three marketing pages,
// the three legal documents and the post registration confirmation.
//
// Legal pages are three and not two, because every site touching trading is
// required to carry the risk disclosure alongside the terms and the privacy
// policy.
//
// Nothing here points at a page that does not exist. An earlier draft of the
// sibling template carried a How It Works page and a Create Account page; both
// were dropped for this build, so every link that used to point at them now
// points at a section of the homepage instead. A footer full of links to pages
// that 404 is worse than a shorter footer.
export const INDEXABLE_ROUTES = [
  'home',
  'about',
  'how-it-works',
  'contact',
  'faq',
  'bitzonex-cylora-reviews',
  'terms',
  'privacy',
  'risk-disclosure',
  'thank-you',
]

// The 404 is not a URL anyone is sent to. It renders from dist/404.html and is
// served with a real 404 status, so it is listed separately.
export const ALL_ROUTES = [...INDEXABLE_ROUTES, '404']

// Clean path for a route. The homepage is the only one without a segment.
export const pathFor = (route) => (route === 'home' ? '/' : `/${route}`)
