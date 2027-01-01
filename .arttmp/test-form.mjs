// Form verification over CDP.
//
// Drives the real form in a real browser, intercepts the outgoing request and
// asserts the wire format, and covers every outcome that matters: validation,
// the trunk-prefix rejection, the relay rejecting the lead, the transport
// failing, the honeypot, and a body that is not JSON.
//
// The preflight is answered FIRST. A sibling project's harness answered the
// OPTIONS request as though it were the POST, which made the suite report an
// empty body and skip the real request entirely - so the request method is
// checked before deciding what to reply with.
//
//   node .arttmp/test-form.mjs [url]   # default http://localhost:4180 (the built dist)
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9342
const URL = process.argv[2] || 'http://localhost:4180/'
const ENDPOINT = 'https://meridianc-au.com/webactive-gb.php'
// The broker signup page a success can hand back. A cross-origin host on
// purpose: the redirect the relay sends is cross-origin, which is what turns
// it into an opaqueredirect under manual redirect handling. Its requests are
// intercepted below and answered with a stub page, so the navigation the
// visitor follows actually lands somewhere measurable.
const REDIRECT_HOST = 'broker-signup.example.com'
const REDIRECT_URL = `https://${REDIRECT_HOST}/login?signupID=test123`

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

let failures = 0
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`)
  if (!ok) console.log(`      expected: ${JSON.stringify(expected)}\n      actual:   ${JSON.stringify(actual)}`)
}

function checkThat(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

async function main() {
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${PORT}`,
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1440,1200',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  let page
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      page = list.find((t) => t.type === 'page')
      if (page) break
    } catch {
      /* not up yet */
    }
    await wait(200)
  }
  if (!page) throw new Error('CDP page target not found')

  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((res, rej) => {
    ws.onopen = res
    ws.onerror = rej
  })

  let id = 0
  const pending = new Map()
  const consoleErrors = []

  // What the page should get back for the next intercepted request.
  let replyMode = 'success'
  const captured = []

  ws.onmessage = async (ev) => {
    const m = JSON.parse(ev.data)

    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
      return
    }

    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      consoleErrors.push((m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '))
    }

    if (m.method === 'Fetch.requestPaused') {
      const { requestId, request } = m.params

      // The stub broker page, so a redirect the visitor follows lands on
      // something measurable instead of a DNS error page.
      if (request.url.includes(REDIRECT_HOST)) {
        await send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: 'Content-Type', value: 'text/html' }],
          body: Buffer.from('<html><body>stub broker signup</body></html>').toString('base64'),
        })
        return
      }

      // Preflight first, and never as though it were the POST.
      if (request.method === 'OPTIONS') {
        await send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 204,
          responseHeaders: [
            { name: 'Access-Control-Allow-Origin', value: '*' },
            { name: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
            { name: 'Access-Control-Allow-Headers', value: 'content-type' },
            { name: 'Access-Control-Max-Age', value: '0' },
          ],
        })
        return
      }

      captured.push({ url: request.url, method: request.method, headers: request.headers, body: request.postData })

      if (replyMode === 'fail-network') {
        await send('Fetch.failRequest', { requestId, errorReason: 'ConnectionRefused' })
        return
      }

      // SUCCESS AS A REDIRECT: what the live relay actually does when the lead
      // lands. Manual redirect handling must surface this as an opaqueredirect
      // with a readable Location rather than a network failure.
      if (replyMode === 'redirect-302') {
        await send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 302,
          responseHeaders: [
            { name: 'Location', value: REDIRECT_URL },
            { name: 'Access-Control-Allow-Origin', value: '*' },
          ],
          body: '',
        })
        return
      }

      // The relay answers 200 with an envelope even when it rejects the lead,
      // so the body decides. "not-json" is the malformed case: an HTML error
      // page or an empty body, which must never be read as a success.
      const bodies = {
        success: JSON.stringify({ status: 'success' }),
        error: JSON.stringify({ status: 'error', message: 'Enter first name. (#8plo9)' }),
        'not-json': '<html><body>502 Bad Gateway</body></html>',
        // Two more success shapes some relay builds use: the broker URL inside
        // the envelope, and the plain success line with the dot marker.
        'redirect-json': JSON.stringify({ status: 'success', redirectUrl: REDIRECT_URL }),
        'success-text': `success. redirectUrl: ${REDIRECT_URL}`,
      }
      const responseCode = replyMode === 'http-500' ? 500 : 200
      const body = bodies[replyMode] ?? bodies.success

      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
        ],
        body: Buffer.from(body).toString('base64'),
      })
    }
  }

  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id
      pending.set(i, res)
      ws.send(JSON.stringify({ id: i, method, params }))
    })

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result?.exceptionDetails) {
      return { __error: r.result.exceptionDetails.exception?.description ?? 'eval failed' }
    }
    return r.result?.result?.value
  }

  await send('Page.enable')
  await send('Runtime.enable')
  // Derived from ENDPOINT rather than written out. A hard-coded script name
  // silently stops matching when the relay moves to a different file, and a
  // suite that does not intercept does not fail - it posts to the live
  // endpoint, which is rate limited to three attempts per five minutes per IP.
  // Matching on the host catches any path on it.
  //
  // Parsed with a regex, not new URL(): this file has a local `const URL`
  // holding the page address, which shadows the global constructor.
  const endpointHost = ENDPOINT.replace(/^https?:\/\//, '').split('/')[0]
  await send('Fetch.enable', {
    patterns: [
      { urlPattern: `*${endpointHost}*`, requestStage: 'Request' },
      { urlPattern: `*${REDIRECT_HOST}*`, requestStage: 'Request' },
    ],
  })
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false })
  // The phone field pre-selects a country from the browser's timezone, so the
  // machine running this suite would otherwise decide the expected result.
  // Pinned to the target market, which is the path a real visitor takes.
  await send('Emulation.setTimezoneOverride', { timezoneId: 'Australia/Sydney' })
  await send('Page.navigate', { url: URL })
  await wait(3500)

  // ---------------------------------------------------------------- helpers
  const fill = (id, value) =>
    evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)})
      if (!el) return 'missing:' + ${JSON.stringify(id)}
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(el, ${JSON.stringify(value)})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return 'ok'
    })()`)

  const submit = () =>
    evaluate(`(() => {
      const form = document.querySelector('form.form')
      if (!form) return 'missing form'
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
      return true
    })()`)

  const errorsNow = () =>
    evaluate(`(() => {
      const out = {}
      document.querySelectorAll('form.form .field__error').forEach((p) => { out[p.id] = p.textContent.trim() })
      return out
    })()`)

  // The banner is the whole-page error strip. It is a separate element from
  // the per field messages, and it carries a role="alert".
  const bannerNow = () =>
    evaluate(`document.querySelector('form.form .form__error span')?.textContent?.trim() ?? null`)

  const pathNow = () => evaluate('location.pathname')

  const settle = () => wait(500)

  /**
   * Wait for the error banner to have text, rather than waiting a fixed time
   * for it to appear.
   *
   * The five places below that assert "the visitor is told it failed" used to
   * sleep a flat 1200ms and then look once. That is fine on an idle machine and
   * it is a coin toss on a busy one: this suite is one of ten that run in
   * sequence, and a full audit that takes 30 seconds when nothing else is
   * running takes 50 when several other sessions are, at which point the fetch
   * has been mocked but React has not re-rendered yet and the check reports a
   * failure that is not there.
   *
   * That happened. It cost a full audit cycle chasing a bug in the form that
   * turned out to be a bug in this file, which is the argument for polling: a
   * suite that fails when the machine is busy trains you to ignore it.
   *
   * It fails open at the deadline, returning whatever is on screen, so a banner
   * that genuinely never arrives is still reported as missing.
   */
  const bannerAfterSubmit = async (timeoutMs = 5000) => {
    const deadline = Date.now() + timeoutMs
    let seen = null
    while (Date.now() < deadline) {
      seen = await bannerNow()
      if (seen) return seen
      await wait(150)
    }
    return seen
  }

  /**
   * The same argument for the request itself, on the success path. The suite
   * asserts that exactly one request was captured, and a fixed sleep that
   * expires before the fetch fires reports zero, which reads as the form not
   * submitting at all.
   */
  const requestAfterSubmit = async (timeoutMs = 5000) => {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline && captured.length === 0) await wait(100)
    return captured.length
  }

  // The consent box ships ticked, at the operator's request. A blind click
  // would switch it off, so the state is set rather than toggled.
  const setConsent = (on) =>
    evaluate(`(() => {
      const el = document.getElementById('agree')
      if (!el) return 'missing agree'
      if (el.checked !== ${on}) el.click()
      return el.checked
    })()`)

  // ------------------------------------------------------- 1. empty submit
  await submit()
  await settle()
  const emptyErrors = await errorsNow()
  console.log('\n--- 1. empty submit ---')
  check('firstName error', emptyErrors['firstName-error'], 'Please enter your first name.')
  check('lastName error', emptyErrors['lastName-error'], 'Please enter your last name.')
  check('email error', emptyErrors['email-error'], 'Please enter your email address.')
  check('phone error', emptyErrors['phone-error'], 'Please enter your phone number.')
  // THE CONSENT BOX SHIPS TICKED, changed at the operator's request on
  // 2026-10-15, so an empty submit no longer raises a consent message - there is
  // nothing left unticked to complain about. The two assertions that expected
  // the old state are replaced by their opposites rather than deleted, so the
  // state of that one line in RegistrationForm.jsx is still held by this suite
  // and flipping it back without changing these will fail here.
  //
  // The reasoning that argued for unticked is kept in RegistrationForm.jsx
  // rather than repeated: a pre-ticked box is weaker consent, under the
  // Australian Spam Act and under the GDPR reasoning the rest of that file
  // leans on. The operator owns that call.
  checkThat(
    'the consent box ships ticked',
    (await evaluate(`document.getElementById('agree').checked`)) === true,
  )
  checkThat(
    'an empty submit raises the four field errors and no consent error',
    emptyErrors['agree-error'] === undefined,
    String(emptyErrors['agree-error']),
  )
  checkThat('no request issued for an invalid form', captured.length === 0, `captured ${captured.length}`)

  // Both directions. A consent message that only ever appears is one nobody has
  // watched disappear, which is how a validator ends up stuck on.
  await setConsent(true)
  await submit()
  await settle()
  const tickedErrors = await errorsNow()
  checkThat(
    'ticking the box clears the consent message',
    tickedErrors['agree-error'] === undefined,
    String(tickedErrors['agree-error']),
  )

  await setConsent(false)
  await submit()
  await settle()
  const untickedErrors = await errorsNow()
  check(
    'unticking the box brings the consent message back',
    untickedErrors['agree-error'],
    'Please agree to the Privacy Policy and Terms & Conditions to continue.',
  )
  checkThat('and still sends nothing', captured.length === 0, `captured ${captured.length}`)
  await setConsent(true)

  // -------------------------------------------------------- 2. bad values
  await fill('firstName', 'Jordan')
  await fill('lastName', 'Clarke')
  await fill('email', 'not-an-email')
  await fill('phone', '0412345678')
  await submit()
  await settle()
  const badErrors = await errorsNow()
  console.log('\n--- 2. invalid email + trunk prefix ---')
  check('email error', badErrors['email-error'], 'Please enter a valid email address, like name@example.com')
  // The leading 0 is rejected with a message rather than stripped in silence.
  // The dial code already sits in the prefix beside the field, so a typed 0
  // means the number would go out with the country code twice.
  check(
    'trunk prefix rejected rather than silently stripped',
    badErrors['phone-error'],
    'Please remove the leading 0. The country code is already selected next to the field.',
  )
  checkThat('still no request', captured.length === 0, `captured ${captured.length}`)

  // ------------------------------------------------- 3. valid -> success
  console.log('\n--- 3. valid submit, wire format ---')

  // The AU timezone is pinned above, so the field keeps the AU default rather
  // than switching - the timezone hint resolves to the default and is ignored.
  const dial = await evaluate(`document.querySelector('.phone__dial')?.textContent?.trim() ?? null`)
  check('defaults to the Australian dial code', dial, '+61')
  check(
    'placeholder matches the selected country',
    await evaluate(`document.getElementById('phone')?.placeholder ?? null`),
    '412 345 678',
  )

  await fill('email', 'jordan@example.com')
  await fill('phone', '412345678')
  await setConsent(true)
  await settle()
  replyMode = 'success'
  // Read ONCE, before the submit, so the assertions below are compared against
  // the page the lead came from rather than /thank-you: the success navigation
  // lands a few milliseconds after the response, which is exactly when the
  // checks run.
  const submitFrom = { hostname: await evaluate('location.hostname'), href: await evaluate('location.href') }
  await submit()
  const capturedCount = await requestAfterSubmit()

  checkThat('exactly one request captured', capturedCount === 1, `captured ${capturedCount}`)
  const req = captured[0] ?? {}
  check('endpoint', req.url, ENDPOINT)
  check('method', req.method, 'POST')

  let body = {}
  try {
    body = JSON.parse(req.body ?? '{}')
  } catch {
    /* handled by the key assertions below */
  }
  check('payload keys', Object.keys(body).sort(), [
    'custom1',
    'custom2',
    'custom3',
    'email',
    'firstName',
    'lastName',
    'offerName',
    'offerWebsite',
    'password',
    'phone',
  ])
  check('firstName', body.firstName, 'Jordan')
  check('lastName', body.lastName, 'Clarke')
  check('email', body.email, 'jordan@example.com')
  check('offerName routes the lead to this brand', body.offerName, 'BitzonexCylora-Site')
  // The site's own domain, never the submission page - the page URL belongs
  // in custom2 alone, and this must not change when the visitor submits from
  // /faq or /contact.
  check('offerWebsite is the site domain, not the page URL', body.offerWebsite, 'bitzonexcylora-au.com')
  check('password constant', body.password, 'Lh23s3')
  check('phone is E.164 and trunk-free', body.phone, '+61412345678')
  // The campaign fields are read from window.location at submit time, not when
  // the module loaded, so they describe the page the visitor actually
  // submitted from. Compared against the page as it was before the submit,
  // rather than hardcoded: the audit port is chosen at runtime, and by the
  // time these checks run the page may already be on /thank-you.
  check('custom1 is the visitor domain', body.custom1, submitFrom.hostname)
  check('custom2 is the exact submission URL', body.custom2, submitFrom.href)
  check('custom3 is the campaign marker', body.custom3, 'a')
  checkThat('the visitor IP is not sent (the relay adds it)', !('ip' in body))
  checkThat(
    'content-type is JSON - the relay does not parse a form body',
    /application\/json/.test(String(req.headers?.['Content-Type'] ?? req.headers?.['content-type'] ?? '')),
    JSON.stringify(req.headers),
  )
  // The exact wire body, printed whole so the payload can be read as the relay
  // receives it.
  console.log('      RAW WIRE BODY:', req.body)
  // The path is read ONCE and used for both the condition and the message.
  // Reading it twice made this check race with the navigation it was measuring:
  // the first call returned "/" because the router had not moved yet, the second
  // returned "/thank-you" a few milliseconds later, and the report read
  // "expected /thank-you, got /thank-you" - a failure that describes a pass.
  //
  // The wait above is for the REQUEST, and the navigation happens after the
  // response comes back, so the path is polled for rather than assumed.
  let successPath = await pathNow()
  for (let i = 0; i < 40 && successPath !== '/thank-you'; i++) {
    await wait(150)
    successPath = await pathNow()
  }
  checkThat('success navigates to /thank-you', successPath === '/thank-you', successPath)

  // The three success shapes the live relay actually uses. Every one must
  // land on the site's own thank you page - never on the broker URL, never on
  // an error message. The lead is already created by the time these responses
  // come back.
  const fillValid = async () => {
    await fill('firstName', 'Jordan')
    await fill('lastName', 'Clarke')
    await fill('email', 'jordan@example.com')
    await fill('phone', '412345678')
    await setConsent(true)
    await wait(150)
  }
  const expectThankYou = async (label) => {
    const reached = await requestAfterSubmit()
    checkThat(`${label} made a request`, reached === 1, `captured ${reached}`)
    let at = await pathNow()
    for (let i = 0; i < 40 && at !== '/thank-you'; i++) {
      await wait(150)
      at = await pathNow()
    }
    checkThat(`${label} lands on the site's thank you page, not the broker URL`, at === '/thank-you', at)
  }

  console.log('\n--- 3b. success arrives as a redirect (302) ---')
  // The browser exposes no Location on an opaqueredirect (verified against
  // Chrome; the fetch spec forbids it), so the form cannot follow it to the
  // broker. What it must do is recognise that a 3xx from the relay means the
  // lead is in, and confirm rather than cry network failure.
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'redirect-302'
  await fillValid()
  await submit()
  const redirectCount = await requestAfterSubmit()
  checkThat('a 302 redirect made a request', redirectCount === 1, `captured ${redirectCount}`)
  let redirectPath = await pathNow()
  for (let i = 0; i < 40 && redirectPath !== '/thank-you'; i++) {
    await wait(150)
    redirectPath = await pathNow()
  }
  checkThat('a 302 is confirmed as success and reaches /thank-you', redirectPath === '/thank-you', redirectPath)

  console.log('\n--- 3c. success envelope carries the broker URL ---')
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'redirect-json'
  await fillValid()
  await submit()
  await expectThankYou('a redirectUrl in the success envelope')

  console.log('\n--- 3d. success is the plain success. redirectUrl line ---')
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'success-text'
  await fillValid()
  await submit()
  await expectThankYou('a plain success. redirectUrl line')

  // ------------------------------------------- 4. relay rejects the lead
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'error'

  await fill('firstName', 'Jordan')
  await fill('lastName', 'Clarke')
  await fill('email', 'jordan@example.com')
  await fill('phone', '412345678')
  await setConsent(true)
  await submit()

  console.log('\n--- 4. the relay rejects the lead (2xx with status error) ---')
  // The request is waited for rather than asserted on the spot. It used to sit
  // behind a flat 1200ms sleep, so by the time the count was read the fetch had
  // always landed; removing the sleep without adding the wait made this check
  // run against zero every time, which reads as the form not submitting.
  const rejectCount = await requestAfterSubmit()
  checkThat('a request was made', rejectCount === 1, `captured ${rejectCount}`)
  const rejected = await bannerAfterSubmit()
  checkThat('the rejection is surfaced', Boolean(rejected), String(rejected))
  // The relay appends a support code like "(#8plo9)". It means nothing to a
  // visitor and reads like an internal error leaking onto the page.
  checkThat('the support code is stripped before display', rejected && !/#/.test(rejected), `shown: ${rejected}`)
  checkThat('the relay wording is what the visitor sees', rejected === 'Enter first name.', `shown: ${rejected}`)
  // A 2xx rejection is about what was typed, so the visitor stays put and can
  // correct it. Navigating to the confirmation page here would be a lie.
  checkThat('stayed on the page instead of navigating', (await pathNow()) === '/', await pathNow())

  // -------------------------------------- 5. transport failure stays put
  console.log('\n--- 5. transport failure ---')
  captured.length = 0
  replyMode = 'fail-network'
  await submit()
  const unreachable = await bannerAfterSubmit()
  check(
    'banner is the transport message, not a "check your details" one',
    unreachable,
    'We could not reach the registration service just now. Please try again in a moment.',
  )
  checkThat('stayed on the page', (await pathNow()) === '/')

  // ---------------------------------- 6. a non-JSON body is NOT a success
  // The failure this guards against: the relay (or a proxy in front of it)
  // returns an HTML error page at HTTP 200. Reading that as success would send
  // the visitor to /thank-you and confirm a registration that never happened.
  console.log('\n--- 6. non-JSON body from the relay ---')
  captured.length = 0
  replyMode = 'not-json'
  await submit()
  const malformed = await bannerAfterSubmit()
  checkThat('an HTML body does not reach /thank-you', (await pathNow()) === '/', await pathNow())
  checkThat('the visitor is told it failed', Boolean(malformed), String(malformed))

  // --------------------------------------- 7. a 500 is the service's fault
  console.log('\n--- 7. the relay returns HTTP 500 ---')
  captured.length = 0
  replyMode = 'http-500'
  await submit()
  const serverFault = await bannerAfterSubmit()
  checkThat('a non-2xx does not reach /thank-you', (await pathNow()) === '/', await pathNow())
  // A 500 must not tell the visitor to check details that were fine, or they
  // will spend the next ten minutes editing a form that was never the problem.
  checkThat(
    'a non-2xx does not blame the visitor\u2019s details',
    serverFault && !/check your details/i.test(serverFault),
    `shown: ${serverFault}`,
  )

  // --------------------------------------------------- 8. honeypot blocks
  console.log('\n--- 8. honeypot ---')
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'success'
  await fill('firstName', 'Jordan')
  await fill('lastName', 'Clarke')
  await fill('email', 'jordan@example.com')
  await fill('phone', '412345678')
  await setConsent(true)
  const honeypotExists = await evaluate(`Boolean(document.querySelector('.hp input'))`)
  checkThat('the honeypot field is rendered', honeypotExists)
  const honeypotOffScreen = await evaluate(`(() => {
    const wrap = document.querySelector('.hp')
    const field = document.querySelector('.hp input')
    if (!wrap || !field) return null
    return {
      tabIndex: field.tabIndex,
      left: wrap.getBoundingClientRect().left,
      ariaHidden: wrap.getAttribute('aria-hidden'),
    }
  })()`)
  checkThat(
    'the honeypot is off screen, out of the tab order and hidden from assistive tech',
    honeypotOffScreen && honeypotOffScreen.tabIndex === -1 && honeypotOffScreen.left < 0 && honeypotOffScreen.ariaHidden === 'true',
    JSON.stringify(honeypotOffScreen),
  )
  await fill('company', 'Spam Co')
  await submit()
  await wait(900)
  checkThat('a filled honeypot sends nothing', captured.length === 0, `captured ${captured.length}`)
  checkThat('stayed on the page', (await pathNow()) === '/', await pathNow())

  // ------------------------------------------- 9. double submit guard
  // A double click can queue two submits before React has re-rendered the
  // button into its disabled state. Both would post the same lead.
  console.log('\n--- 9. double submit ---')
  await send('Page.navigate', { url: URL })
  await wait(2500)
  captured.length = 0
  replyMode = 'success'
  await fill('firstName', 'Jordan')
  await fill('lastName', 'Clarke')
  await fill('email', 'jordan@example.com')
  await fill('phone', '412345678')
  await setConsent(true)
  await evaluate(`(() => {
    const form = document.querySelector('form.form')
    form.requestSubmit()
    form.requestSubmit()
    form.requestSubmit()
    return true
  })()`)
  await wait(1500)
  checkThat('three rapid submits send one request', captured.length === 1, `captured ${captured.length}`)

  // ------------------------------- 10. the contact page posts identically
  // The homepage form and the contact form are the same component. This is
  // what proves the second render site did not drift from the first.
  console.log('\n--- 10. the contact page uses the same wire format ---')
  await send('Page.navigate', { url: `${URL.replace(/\/$/, '')}/contact` })
  await wait(2500)
  captured.length = 0
  replyMode = 'success'
  const contactHasForm = await evaluate(`Boolean(document.getElementById('contact-form'))`)
  checkThat('the contact page renders the shared form', contactHasForm)
  await fill('firstName', 'Ayesha')
  await fill('lastName', 'Khan')
  await fill('email', 'ayesha@example.com')
  await fill('phone', '412345678')
  await setConsent(true)
  const contactFrom = { hostname: await evaluate('location.hostname'), href: await evaluate('location.href') }
  await submit()
  await wait(1500)
  checkThat('the contact form sends one request', captured.length === 1, `captured ${captured.length}`)
  const contactReq = captured[0] ?? {}
  check('endpoint', contactReq.url, ENDPOINT)
  let contactBody = {}
  try {
    contactBody = JSON.parse(contactReq.body ?? '{}')
  } catch {
    /* caught below */
  }
  check('payload keys', Object.keys(contactBody).sort(), [
    'custom1',
    'custom2',
    'custom3',
    'email',
    'firstName',
    'lastName',
    'offerName',
    'offerWebsite',
    'password',
    'phone',
  ])
  check('offerName routes the lead to this brand', contactBody.offerName, 'BitzonexCylora-Site')
  check('offerWebsite is the site domain on the contact page too', contactBody.offerWebsite, 'bitzonexcylora-au.com')
  check('phone is E.164', contactBody.phone, '+61412345678')
  check('custom1 is the visitor domain', contactBody.custom1, contactFrom.hostname)
  check('custom2 is the contact page URL', contactBody.custom2, contactFrom.href)
  check('custom3 is the campaign marker', contactBody.custom3, 'a')
  // Same rule as the homepage submit above: one read, used for both the
  // condition and the message, with the path polled for rather than sampled.
  let contactPath = await pathNow()
  for (let i = 0; i < 40 && contactPath !== '/thank-you'; i++) {
    await wait(150)
    contactPath = await pathNow()
  }
  checkThat('success navigates to /thank-you', contactPath === '/thank-you', contactPath)

  console.log('\nCONSOLE ERRORS:', consoleErrors.length ? consoleErrors : 'none')
  console.log(`\n${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)

  ws.close()
  chrome.kill()
  process.exit(failures ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
