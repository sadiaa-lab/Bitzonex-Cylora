import { metadataFor } from '../../src/lib/metadata.js'
import JsonLd from '../../src/components/JsonLd.jsx'
import RiskDisclosure from '../../src/components/RiskDisclosure.jsx'

// Risk disclosure. The whole page is the component; this file wires the route to its
// metadata and its structured data and does nothing else.
//
// THE ROUTE STRING IS THE SAME KEY src/data/seo.js uses, which is what keeps
// the title, the canonical and the JSON-LD pointing at the same page. It is
// written out here rather than derived from the folder name because the two
// differ in one case - bitzonex-cylora-reviews - and a rule that is right
// eight times out of nine is worse than a string repeated nine times.

export const metadata = metadataFor('risk-disclosure')

export default function Page() {
  return (
    <>
      <JsonLd route="risk-disclosure" />
      <RiskDisclosure />
    </>
  )
}
