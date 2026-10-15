import { PRIVACY } from '../data/pages.js'
import LegalPage from './LegalPage.jsx'

// The Privacy page.
//
// Section 4 is load bearing in a way the rest of this file is not: it promises
// there is no third party analytics on this site and no IP geolocation lookup.
// Both promises are kept in code rather than in copy, by index.html shipping no
// tracking tag and by usePhoneField reading the browser timezone instead of
// calling a service. If either changes, this page has to change in the same
// commit, and .arttmp/verify-ssg.mjs fails the build when they drift apart.
export default function Privacy() {
  return (
    <LegalPage
      hero={PRIVACY.hero}
      updated={PRIVACY.updated}
      sections={PRIVACY.sections}
      callout={PRIVACY.callout}
    />
  )
}
