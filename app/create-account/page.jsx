import { metadataFor } from '../../src/lib/metadata.js'
import JsonLd from '../../src/components/JsonLd.jsx'
import CreateAccountPage from '../../src/components/CreateAccountPage.jsx'

// Create account. The whole page is the component; this file wires the route to
// its metadata and its structured data and does nothing else.

export const metadata = metadataFor('create-account')

export default function Page() {
  return (
    <>
      <JsonLd route="create-account" />
      <CreateAccountPage />
    </>
  )
}
