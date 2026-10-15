import { metadataFor } from '../src/lib/metadata.js'
import JsonLd from '../src/components/JsonLd.jsx'

import Hero from '../src/components/Hero.jsx'
import TrustStrip from '../src/components/TrustStrip.jsx'
import WhatIs from '../src/components/WhatIs.jsx'
import HowItWorks from '../src/components/HowItWorks.jsx'
import Coverage from '../src/components/Coverage.jsx'
import Features from '../src/components/Features.jsx'
import WhyAustralia from '../src/components/WhyAustralia.jsx'
import Compare from '../src/components/Compare.jsx'
import Safety from '../src/components/Safety.jsx'
import FaqTeaser from '../src/components/FaqTeaser.jsx'
import ClosingCta from '../src/components/ClosingCta.jsx'

// =========================================================
// The homepage
// =========================================================
// Under Vite this composition lived in src/renderRoute.jsx, in a HOME constant
// that was used twice: once by the client, where App.jsx picked the route, and
// once by scripts/build.mjs, which ran renderToString over it. Next renders the
// page for both, so the constant becomes this file and renderRoute.jsx is gone.
//
// THE ORDER IS THE OPERATOR'S BRIEF of 2026-10-14, section for section:
//
//   1  Hero, which carries the registration form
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
// Section 10 of that brief, testimonials, is deliberately not built. The brief's
// own note says to add real reviews only and to skip the section until genuine
// ones exist, and there are none.
//
// Two things about this order are deliberate and worth keeping written down:
//
//   * The form is in the hero, which is what the brief asks for. It carries
//     id="register" so every CTA on the page scrolls to it.
//   * The form is rendered here once and again on /contact, which is a different
//     page, so the six field ids stay unique across any one document.
// =========================================================

export const metadata = metadataFor('home')

export default function Page() {
  return (
    <>
      <JsonLd route="home" />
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
}
