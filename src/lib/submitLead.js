import { ACCOUNT_PASSWORD, DOMAIN, OFFER_NAME, RELAY_ENDPOINT } from '../data/site.js'

// =========================================================
// Lead submission
// =========================================================
// One JSON POST to the shared registration relay, which forwards the lead to
// the broker API and answers with a normalised envelope:
//
//   { "status": "success" | "error", "message": "...", "_debug": { ... } }
//
// WIRE FORMAT. `Content-Type: application/json` is load bearing, not a
// preference. A form encoded body arrives at the relay as six empty strings,
// gets forwarded blank, and comes back "Enter first name." no matter what the
// visitor typed. Send JSON or the form is broken in a way that only shows up
// in production.
//
// TEN KEYS GO OUT. The relay adds `ip` itself from the connection, so it is
// never read or sent here. `password` is the template constant every site
// built on this template ships in its public bundle; it is not a secret.
// `offerName` is what routes the lead to this brand, and omitting it drops
// the lead into a shared default funnel instead. `offerWebsite` is the site's
// own domain, constant, never the submission page. `custom1`..`custom3` are
// the campaign fields (visitor domain, exact page URL, campaign marker) and
// are read from window.location at submit time.
//
// FAILURE HAS TWO FLAVOURS and the visitor is told different things for each:
// a 2xx carrying status "error" is the relay rejecting what was typed, so
// checking the details is the right advice. A non 2xx is the service's
// problem, so telling the visitor to check details that were fine sends them
// round a loop they cannot escape.
// =========================================================

const TIMEOUT_MS = 15000

// The relay appends a support code to its messages, e.g. "Enter first name.
// (#8plo9)". It means nothing to a visitor and reads like an error leak.
function stripSupportCode(message) {
  return String(message).replace(/\s*\(#[A-Za-z0-9]+\)\s*$/, '').trim()
}

// Exported so the form's own catch-all can use the same wording. Two copies of
// a user facing string is how a site ends up saying two different things about
// the same failure.
export const UNREACHABLE =
  'We could not reach the registration service just now. Please try again in a moment.'
const REJECTED = 'Something went wrong. Please check your details and try again.'

/**
 * @param {{firstName: string, lastName: string, email: string, phone: string}} lead
 *   `phone` must already be E.164. See toE164 in phoneFormat.js.
 * @returns {Promise<{ok: true} | {ok: false, message: string}>}
 */
export async function submitLead({ firstName, lastName, email, phone }, signal) {
  // The campaign fields are read here, at submit time, not when the module
  // loads. Reading them at load time would freeze the first page the visitor
  // opened into every submission that followed, so a lead from /faq would be
  // attributed to the homepage. The guard exists for the prerender, where
  // window is undefined and the form cannot be submitted anyway.
  const custom1 = typeof window !== 'undefined' ? window.location.hostname : ''
  const custom2 = typeof window !== 'undefined' ? window.location.href : ''

  // Built key by key rather than spread from the caller, so the wire format is
  // readable in one place and a stray form field cannot widen the payload.
  const body = {
    email: String(email ?? '').trim(),
    firstName: String(firstName ?? '').trim(),
    lastName: String(lastName ?? '').trim(),
    password: ACCOUNT_PASSWORD,
    phone: String(phone ?? '').trim(),
    offerName: OFFER_NAME,
    // The site's own domain, the same constant the canonical URLs use. It is
    // NOT the submission page: the page URL travels in custom2 alone, so this
    // stays put no matter which page a visitor submits from.
    offerWebsite: DOMAIN,
    custom1,
    custom2,
    custom3: 'a',
  }

  let response
  try {
    response = await fetch(RELAY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch {
    // A timeout, a CORS rejection and a dropped connection are indistinguishable
    // from here, because fetch rejects the same way for all three. One honest
    // message, rather than a guess that might tell the visitor the lead
    // definitely failed and invite a duplicate submission.
    return { ok: false, message: UNREACHABLE }
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // An HTML error page or an empty body. Never treated as success: an empty
    // or non JSON body must not reach /thank-you, or we would be confirming a
    // registration that never happened.
    data = null
  }

  // The HTTP status is checked as well as the envelope. A 500 carrying a well
  // formed success body is still a failure, and reading only data.status would
  // report it as a success and send the visitor to the confirmation page for a
  // lead that was never sent.
  const serverMessage =
    typeof data?.message === 'string' ? stripSupportCode(data.message) : ''

  if (!response.ok) {
    return { ok: false, message: serverMessage || UNREACHABLE }
  }

  if (!data || data.status !== 'success') {
    return { ok: false, message: serverMessage || REJECTED }
  }

  return { ok: true }
}
