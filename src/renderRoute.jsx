import Seo from './components/Seo.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { LegalProvider } from './components/LegalModal.jsx'

import Hero from './components/Hero.jsx'
import TrustStrip from './components/TrustStrip.jsx'
import WhatIs from './components/WhatIs.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Coverage from './components/Coverage.jsx'
import Features from './components/Features.jsx'
import WhyAustralia from './components/WhyAustralia.jsx'
import Compare from './components/Compare.jsx'
import Safety from './components/Safety.jsx'
import FaqTeaser from './components/FaqTeaser.jsx'
import ClosingCta from './components/ClosingCta.jsx'

import About from './components/About.jsx'
import HowItWorksPage from './components/HowItWorksPage.jsx'
import Contact from './components/Contact.jsx'
import FaqPage from './components/FaqPage.jsx'
import ReviewsPage from './components/ReviewsPage.jsx'
import Terms from './components/Terms.jsx'
import Privacy from './components/Privacy.jsx'
import RiskDisclosure from './components/RiskDisclosure.jsx'
import ThankYou from './components/ThankYou.jsx'
import NotFound from './components/NotFound.jsx'

// =========================================================
// The page tree for a given route
// =========================================================
// Used twice: by the client, where App picks the route and renders it, and by
// the build, where renderToString runs over the same function to produce the
// static HTML. Keeping it to one function is what guarantees the baked markup
// hydrates without a mismatch.
//
// THE HOMEPAGE ORDER IS THE OPERATOR'S BRIEF of 2026-10-14, section for section:
//
//   1  Hero, which now carries the registration form and the risk strip
//   2  Trust strip
//   3  What is it
//   4  How it works, three steps
//   5  Markets
//   6  Key features
//   7  Why Australians
//   8  AI assisted vs manual, the comparison table
//   9  Is it safe, with the CTA
//   10 FAQs, all eight
//   11 Final CTA
//
// Section 10 of the brief, testimonials, is deliberately not built. The brief's
// own note says to add real reviews only and to skip the section until genuine
// ones exist. There are none, so there is no section, rather than an empty one
// or a filled in invented one.
//
// Two things about this order are deliberate and worth writing down:
//
//   * The form is in the hero, which is what the brief asks for. It carries
//     id="register" so every CTA on the page scrolls to it, and the risk strip
//     sits directly above it so a reader still meets the downside before being
//     asked for a phone number.
//   * The form is rendered here once and again on /contact, which is a different
//     page, so the six field ids stay unique across any one document.
// =========================================================

const Layout = ({ routeName, children }) => (
  <LegalProvider>
    <Seo route={routeName} />
    <a className="skip-link" href="#main">
      Skip to content
    </a>
    <Header route={routeName} />
    <main id="main">{children}</main>
    <Footer />
  </LegalProvider>
)

const HOME = (
  <>
    <Hero />
    <TrustStrip />
    <WhatIs />
    <HowItWorks />
    <Coverage />
    <Features />
    <WhyAustralia />
    <Compare />
    <Safety />
    <FaqTeaser />
    <ClosingCta />
  </>
)

const PAGES = {
  home: HOME,
  about: <About />,
  'how-it-works': <HowItWorksPage />,
  contact: <Contact />,
  faq: <FaqPage />,
  'bitzonex-cylora-reviews': <ReviewsPage />,
  terms: <Terms />,
  privacy: <Privacy />,
  'risk-disclosure': <RiskDisclosure />,
  'thank-you': <ThankYou />,
  404: <NotFound />,
}

export function renderRoute(route) {
  const page = PAGES[route]

  // An unknown route key is a wiring mistake rather than a bad URL, and it
  // should say so at build time rather than render an empty shell.
  if (!page) throw new Error(`renderRoute: no page for route "${route}"`)

  return <Layout routeName={route}>{page}</Layout>
}
