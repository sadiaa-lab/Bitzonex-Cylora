// One-shot probe of the LIVE lead relay.
//
//   node .arttmp/live-probe.mjs            # refuses to run without --confirm
//   node .arttmp/live-probe.mjs --confirm
//
// Read this before running it.
//
// WHY IT EXISTS. The form's error mapping has a table of the relay's own
// error codes, and that table should be observed against whatever host the
// site actually posts to rather than carried over from a sibling project.
// This sends one deliberately invalid payload so the real envelope can be
// read: whether _debug.affilix_raw exists, what shape it takes, and which
// codes the relay emits.
//
// It was run against theunion-ai.com on 2026-09-24 and every code in
// FIELD_BY_ERROR except 10089 was observed. The relay then moved to
// meridianc-au.com on 2026-11-05, and this was re-run there on 2027-01-01
// while chasing the "lead lands but the form says unreachable" failure:
// HTTP 400 with {"status":"error","message":"Please enter your first and last
// name."} - no _debug block, no (#code) suffix, and CORS headers present on
// both the preflight and the POST response. The success path was NOT probed:
// it creates a real lead.
//
// Re-run it when the endpoint changes, and update this note with the date and
// the codes actually seen.
//
// IT SPENDS A RATE LIMIT. The relay allows three attempts per five minutes per
// IP. A form submission by a real visitor in the next five minutes would be
// the second of the three, so run this when nobody is testing the form.
//
// IT CREATES NO LEAD. The payload is intentionally invalid - firstName is
// empty - so the relay rejects it. Do not "fix" the payload to make it
// succeed: a success would create a real lead against a mailbox nobody here
// controls.
//
// Run it from Node, not a browser. CORS is a browser policy, so a plain fetch
// sees the true envelope and the true HTTP status.
//
// This deliberately does NOT call submitLead(): that function normalizes the
// response into { ok, message, errors } and drops the diagnostic block, which
// is the one thing this probe exists to read.

const ENDPOINT = 'https://meridianc-au.com/webactive-gb.php'

const payload = {
  email: 'probe@example.com',
  firstName: '', // deliberately empty - this is what makes it safe
  lastName: 'Probe',
  password: 'Lh23s3',
  phone: '+61400000000',
  offerName: 'BitzonexCylora-Site',
}

const stripCode = (m) => String(m ?? '').replace(/\s*\(#[A-Za-z0-9]+\)\s*$/, '').trim()

async function main() {
  if (!process.argv.includes('--confirm')) {
    console.log('Refusing to run without --confirm.\n')
    console.log('This sends a real request to', ENDPOINT)
    console.log('and spends one of the three attempts the relay allows per five minutes.\n')
    console.log('It is safe in the sense that it creates no lead (firstName is empty),')
    console.log('but it is an outward-facing request, so it is opt-in.\n')
    console.log('Address confirmed? Re-run with:  node .arttmp/live-probe.mjs --confirm')
    process.exit(2)
  }

  console.log('POST', ENDPOINT)
  console.log('payload:', JSON.stringify(payload), '\n')

  let res
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (e) {
    console.error('Request failed entirely:', e.message)
    console.error('A network failure here tells us nothing about the relay.')
    process.exit(1)
  }

  console.log('HTTP', res.status, res.headers.get('content-type') ?? '')

  const text = await res.text()
  let data = null
  try {
    data = JSON.parse(text)
  } catch {
    console.log('\nBody was not JSON:\n', text.slice(0, 600))
    process.exit(1)
  }

  console.log('\n--- full envelope ---')
  console.log(JSON.stringify(data, null, 2))

  console.log('\n--- what this tells us ---')
  console.log('status          :', data.status)
  console.log('message raw     :', JSON.stringify(data.message))
  console.log('message stripped:', JSON.stringify(stripCode(data.message)))
  console.log(
    'code stripped   :',
    data.message && /\(#/.test(data.message) ? 'yes, the (#code) suffix is present' : 'NO - stripper may be unnecessary',
  )

  const dbg = data._debug ?? {}
  console.log('_debug keys     :', Object.keys(dbg).join(', ') || '(none)')
  console.log('payload_sent    :', JSON.stringify(dbg.payload_sent ?? null))

  const raw = dbg.affilix_raw
  if (!raw) {
    console.log(
      '\naffilix_raw     : ABSENT. The code table in src/lib/useLeadForm.js is inert\n' +
        '                  against this host; the phrase pass is doing the mapping.',
    )
  } else {
    let parsed = null
    try {
      parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    } catch (e) {
      console.log('\naffilix_raw     : present but did not parse:', e.message)
    }
    console.log('affilix_raw     :', JSON.stringify(parsed, null, 2))
    if (Array.isArray(parsed?.errors)) {
      console.log('\n--- reconcile FIELD_BY_ERROR with these codes ---')
      for (const err of parsed.errors) {
        console.log(`  code ${err.code} -> ${JSON.stringify(stripCode(err.message))}`)
      }
      console.log('\nUpdate FIELD_BY_ERROR in src/lib/useLeadForm.js if any code is missing.')
    }
  }

  console.log('\n--- proof the relay read the JSON body ---')
  const sent = dbg.payload_sent ?? {}
  console.log(
    'offerName routed:',
    sent.offerName === 'BitzonexCylora-Site'
      ? 'YES - Ceravindo-Site'
      : `NO - got ${JSON.stringify(sent.offerName)}; leads would go to a shared funnel`,
  )
  console.log(
    'fields arrived  :',
    sent.firstName !== undefined
      ? 'YES - the relay saw the field, so it parsed JSON (a form body arrives empty)'
      : 'CANNOT TELL - payload_sent not present',
  )
  console.log('\nDone. Do not loop this - the relay allows three attempts per five minutes.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
