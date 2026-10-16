// =========================================================
// Per route SEO configuration. Single source of truth for
// <title>, descriptions, canonicals, robots rules, Open
// Graph, Twitter cards and JSON-LD.
// =========================================================
// Consumed twice: by <Seo/> in the browser and by scripts/build.mjs at build
// time, so a hydrated page's head is identical to the one the server shipped.
//
// Nothing here invents facts. The structured data describes the platform, the
// site and the pages that actually exist. There is no aggregateRating, no
// offer price and no review markup, because we have no verified figures to put
// in them, and inventing them is both dishonest and a fast route to a manual
// action.
//
// Two house rules are asserted by .arttmp/verify-seo.mjs rather than trusted:
// a title under 60 characters, and a description under 155 that ends in a call
// to action.
// =========================================================
import { FAQ_TEASER } from './home.js'
import { FAQ_PAGE } from './pages.js'
import { BRAND, SITE } from './site.js'

export { SITE }
export const OG_IMAGE = `${SITE}/og-image.png`
export const OG_WIDTH = '1200'
export const OG_HEIGHT = '630'

// ---------- JSON-LD builders ----------

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: BRAND,
  url: `${SITE}/`,
  logo: `${SITE}/favicon.svg`,
  description:
    'Bitzonex Cylora is a technology platform that reads market data with an AI engine and places trades according to rules the account holder sets.',
  inLanguage: 'en-AU',
  areaServed: 'Australia',
  // No email, no address and no telephone here on purpose. Structured data is
  // surfaced directly in search results, and publishing a mailbox nobody has
  // confirmed is monitored is worse than publishing no contact detail at all.
  // The contact page is the contact route, and it says so.
}

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: `${SITE}/`,
  name: BRAND,
  inLanguage: 'en-AU',
  publisher: { '@id': `${SITE}/#organization` },
}

const service = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE}/#service`,
  name: 'Bitzonex Cylora Automated Trading Platform',
  serviceType: 'Automated trading platform',
  description:
    'An AI engine that reads market data and places trades according to rules the account holder sets, across crypto, forex, metals, indices and commodities.',
  provider: { '@id': `${SITE}/#organization` },
  areaServed: 'Australia',
  audience: { '@type': 'Audience', audienceType: 'Traders in Australia' },
  // Deliberately no `offers` block. Pricing depends on the account and the
  // region, and structured data is surfaced directly in search results, so a
  // figure here would be a claim we cannot stand behind.
  inLanguage: 'en-AU',
}

function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE}${item.path}`,
    })),
  }
}

/**
 * FAQPage markup for a set of questions.
 *
 * Built from the same array the page renders, so the markup can never list a
 * question the visitor cannot see. Google treats a mismatch as spam, and the
 * only way to guarantee there is not one is to have a single source.
 */
function faqPageSchema(items, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    inLanguage: 'en-AU',
    isPartOf: { '@id': `${SITE}/#website` },
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

// Every question on the FAQ page, flattened out of its groups. The page shows
// them grouped; the structured data does not care about the grouping.
const ALL_FAQ = FAQ_PAGE.groups.flatMap((group) => group.items)

// The homepage carries all eight questions now, so the structured data is built
// from the same array the page renders rather than from a copy of it. A schema
// that lists a question the visitor cannot see is treated as spam, and the only
// way to guarantee there is not one is to have a single source.
const HOME_FAQ = FAQ_TEASER.items

// ---------- Routes ----------

export const seo = {
  home: {
    // 50 characters. Carries the brand, the category and the market, and still
    // fits before a search result truncates it.
    // From the operator's brief, with the brand swapped. 59 characters, which
    // is inside the 60 the SEO suite holds every title to, and it is the
    // longest version of the brief's title that fits.
    title: 'AI Trading Platform Australia from AU$250 | Bitzonex Cylora',
    description:
      'Bitzonex Cylora is an AI trading platform for Australians. Trade crypto, forex, stocks and commodities with AI market insights. Start from AU$250.',
    keywords:
      'Bitzonex Cylora, AI trading platform Australia, AI trading platform, automated trading platform Australia, bitzonexcylora-au, crypto forex stocks commodities trading',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    // THE HOMEPAGE CANONICAL HAS NO TRAILING SLASH, and it carried one until the
    // move to Next.js. Next normalises the root of a URL when it builds a
    // canonical, so `https://bitzonexcylora-au.com/` came out as
    // `https://bitzonexcylora-au.com` no matter how it was passed in - as an
    // absolute URL, or as the path `/` resolved against metadataBase.
    //
    // The alternative was a post-build step rewriting the file back, which is a
    // build that edits its own output to disagree with its own framework. The
    // source of truth moves one character instead, and the canonical, the
    // og:url and the sitemap all agree again because all three read this line.
    //
    // The two addresses are the same resource; this only matters because a
    // canonical that disagrees with a sitemap is the one thing a canonical
    // exists to prevent.
    canonical: SITE,
    ogImageAlt: 'Bitzonex Cylora, an AI trading platform built for Australians',
    schema: [organization, website, service, faqPageSchema(HOME_FAQ, `${SITE}/`)],
  },

  about: {
    title: 'About Bitzonex Cylora | An AI Trading Platform',
    description:
      'Bitzonex Cylora is an AI trading platform made for Australian residents. See why we built it, who it suits, and the claims we refuse to make.',
    keywords:
      'about Bitzonex Cylora, Bitzonex Cylora Australia, AI trading platform company, who owns Bitzonex Cylora',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/about`,
    ogImageAlt: 'About Bitzonex Cylora',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        '@id': `${SITE}/about#page`,
        name: 'About Bitzonex Cylora',
        url: `${SITE}/about`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
    ],
  },

  contact: {
    title: 'Contact Bitzonex Cylora | Ask Us Anything',
    description:
      'Questions about your account or how Bitzonex Cylora works? Send us your details and a real person will come back to you.',
    keywords: 'contact Bitzonex Cylora, Bitzonex Cylora support, Bitzonex Cylora Australia contact',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/contact`,
    ogImageAlt: 'Contact Bitzonex Cylora',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Contact Us', path: '/contact' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        '@id': `${SITE}/contact#page`,
        name: 'Contact Bitzonex Cylora',
        url: `${SITE}/contact`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
    ],
  },

  faq: {
    title: 'Bitzonex Cylora FAQ | Trading Questions Answered',
    description:
      'How Bitzonex Cylora works, what it costs to register, and what happens if a trade goes wrong. Read the questions people ask first.',
    keywords:
      'Bitzonex Cylora FAQ, is Bitzonex Cylora legit, AI trading questions, Bitzonex Cylora how it works',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/faq`,
    ogImageAlt: 'Bitzonex Cylora frequently asked questions',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE}/faq#page`,
        name: 'Bitzonex Cylora Frequently Asked Questions',
        url: `${SITE}/faq`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
      faqPageSchema(ALL_FAQ, `${SITE}/faq`),
    ],
  },

  'create-account': {
    title: 'Create Your Free Account | Bitzonex Cylora',
    description:
      'Three details, about a minute, and no card. See what registering does and does not do, then create your free Bitzonex Cylora account.',
    keywords:
      'create Bitzonex Cylora account, Bitzonex Cylora sign up, free trading account Australia, register Bitzonex Cylora',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/create-account`,
    ogImageAlt: 'Create a free Bitzonex Cylora account',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Create Account', path: '/create-account' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE}/create-account#page`,
        name: 'Create Your Free Bitzonex Cylora Account',
        url: `${SITE}/create-account`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
    ],
  },

  'how-it-works': {
    title: 'How Bitzonex Cylora Works | Three Steps',
    description:
      'From signing up to your first trade in three steps. See what the engine does while it waits, and what it will never do.',
    keywords: 'how Bitzonex Cylora works, AI trading platform steps, automated trading Australia',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/how-it-works`,
    ogImageAlt: 'How Bitzonex Cylora works, in three steps',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'How It Works', path: '/how-it-works' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE}/how-it-works#page`,
        name: 'How Bitzonex Cylora Works',
        url: `${SITE}/how-it-works`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
    ],
  },

  'bitzonex-cylora-reviews': {
    // The page carries no reviews and says so. The title does not claim any.
    title: 'Reviews | Bitzonex Cylora',
    description:
      'We do not publish reviews yet, because we have none we can verify. See what to check before signing up with anyone, including us.',
    keywords: 'Bitzonex Cylora reviews, AI trading platform reviews Australia, is Bitzonex Cylora legit',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    canonical: `${SITE}/bitzonex-cylora-reviews`,
    ogImageAlt: 'Bitzonex Cylora reviews',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Reviews', path: '/bitzonex-cylora-reviews' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE}/bitzonex-cylora-reviews#page`,
        name: 'Reviews Of Bitzonex Cylora',
        url: `${SITE}/bitzonex-cylora-reviews`,
        inLanguage: 'en-AU',
        isPartOf: { '@id': `${SITE}/#website` },
      },
    ],
  },

  terms: {
    title: 'Terms And Conditions | Bitzonex Cylora',
    description:
      'The rules that cover your use of the Bitzonex Cylora website and platform, written in plain English. Read them before you register.',
    keywords: 'Bitzonex Cylora terms and conditions, platform terms, user agreement',
    robots: 'index, follow, max-image-preview:large',
    canonical: `${SITE}/terms`,
    ogImageAlt: 'Bitzonex Cylora terms and conditions',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Terms And Conditions', path: '/terms' }]),
    ],
  },

  privacy: {
    title: 'Privacy Policy | Bitzonex Cylora',
    description:
      'What Bitzonex Cylora collects, why we collect it, and what we never do with it. See how your details are handled before you register.',
    keywords: 'Bitzonex Cylora privacy policy, data protection, personal information Australia',
    robots: 'index, follow, max-image-preview:large',
    canonical: `${SITE}/privacy`,
    ogImageAlt: 'Bitzonex Cylora privacy policy',
    schema: [
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy' }]),
    ],
  },

  'risk-disclosure': {
    title: 'Risk Disclosure | Bitzonex Cylora',
    description:
      'What trading actually risks, written so it can be understood rather than skipped. Read this before you open an account.',
    keywords:
      'trading risk disclosure, Bitzonex Cylora risk warning, trading losses Australia',
    robots: 'index, follow, max-image-preview:large',
    canonical: `${SITE}/risk-disclosure`,
    ogImageAlt: 'Bitzonex Cylora risk disclosure',
    schema: [
      breadcrumbs([
        { name: 'Home', path: '/' },
        { name: 'Risk Disclosure', path: '/risk-disclosure' },
      ]),
    ],
  },

  // Post registration confirmation. noindex AND no canonical on purpose: they
  // are contradictory signals, so it carries only the first. It should never
  // appear in a search result and there is nothing here worth indexing.
  'thank-you': {
    title: 'Thank You | Bitzonex Cylora',
    description:
      'Your registration has been received. Here is what happens next, and what to do if you hear nothing at all.',
    robots: 'noindex, nofollow',
    canonical: '',
    ogImageAlt: 'Bitzonex Cylora registration received',
    // Not a landing page. Nothing to advertise and no reason to be indexed.
    noSocial: true,
    schema: [],
  },

  // Served as dist/404.html with a real 404 status. noindex, and no canonical:
  // a 404 has no canonical URL to point at.
  404: {
    title: 'Page Not Found | Bitzonex Cylora',
    description:
      'That page does not exist on bitzonexcylora-au.com. Head back to the homepage, read the FAQ, or get in touch with us.',
    robots: 'noindex, nofollow',
    canonical: '',
    noSocial: true,
    schema: [],
  },
}
