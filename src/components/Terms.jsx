import { TERMS } from '../data/pages.js'
import LegalPage from './LegalPage.jsx'

// The Terms page. Body content comes from data/pages.js so it can be revised
// without touching JSX, and the risk pointer below sits above the sections
// rather than after twelve screens of clauses.
export default function Terms() {
  return (
    <LegalPage
      hero={TERMS.hero}
      updated={TERMS.updated}
      sections={TERMS.sections}
      callout={TERMS.callout}
    />
  )
}
