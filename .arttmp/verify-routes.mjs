// Route + hydration verification against the built out/.
//
// The point of the prerender is that the baked HTML and the client's first
// render agree. When they do not, React 19 logs a hydration error and throws
// the server's markup away to re-render from scratch - so console errors on
// load are the signal, and every route is loaded cold to catch them.
//
// Also checks that client-side navigation still works from a cold load, and
// that an unknown path returns the 404 document rather than the homepage.
//
//   node .arttmp/verify-routes.mjs [baseUrl]
import { spawn } from 'node:child_process'
import { seo } from '../src/data/seo.js'
import { ALL_ROUTES } from './routes.mjs'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9343
const BASE = process.argv[2] || 'http://localhost:4180'

// Canonicals are absolute production URLs by design - a canonical pointing at
// localhost would be worse than none - so they are compared against the real
// origin, not the server under test.
const SITE = 'https://bitzonexcylora-au.com'

// The header nav renders this many links, and the check below uses it to tell
// "the chrome rendered" from "the chrome rendered empty".
//
// Five as of 2026-10-19, when Reviews joined the header: Home, About Us,
// Contact Us, FAQ, Reviews. The number is
// asserted rather than derived because a nav that quietly loses a link is
// exactly the regression this is here to catch.
const NAV_LINKS = 5

// Hand written, because the h1 of a page is copy rather than data this suite
// can reach without importing a component. A page renamed here without the
// matching rename in src/ is the failure this catches.
const H1 = {
  home: 'Bitzonex Cylora: The AI Trading Platform Australia Can Count On',
  about: 'About Bitzonex Cylora',
  'how-it-works': 'How Bitzonex Cylora Works',
  contact: 'Contact Bitzonex Cylora',
  faq: 'Bitzonex Cylora Frequently Asked Questions',
  'bitzonex-cylora-reviews': 'Reviews Of Bitzonex Cylora',
  terms: 'Terms And Conditions',
  privacy: 'Privacy Policy',
  'risk-disclosure': 'Risk Disclosure',
  'thank-you': 'Thanks, We Have Your Details',
}

const ROUTES = ALL_ROUTES.filter((route) => route !== '404').map((route) => ({
  path: route === 'home' ? '/' : `/${route}`,
  title: seo[route].title,
  h1: H1[route],
}))

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

let failures = 0
function check(label, cond, detail = '') {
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
      '--window-size=1440,1000',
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
      /* not up */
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
  let errors = []

  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
      return
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push((m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '))
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(`EXCEPTION: ${m.params.exceptionDetails.text} ${m.params.exceptionDetails.exception?.description ?? ''}`)
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push(`LOG: ${m.params.entry.text}`)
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
    if (r.result?.exceptionDetails) return { __error: r.result.exceptionDetails.exception?.description }
    return r.result?.result?.value
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await send('Emulation.setTimezoneOverride', { timezoneId: 'Australia/Sydney' })

  for (const route of ROUTES) {
    errors = []
    await send('Page.navigate', { url: `${BASE}${route.path}` })
    await wait(2200)

    const state = await evaluate(`(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim() ?? null,
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
      mainNodes: document.getElementById('main')?.querySelectorAll('section, article').length ?? 0,
      jsonLd: document.querySelectorAll('script[data-seo-jsonld]').length,
      hasFooter: Boolean(document.querySelector('footer')),
      navLinks: document.querySelectorAll('.site-nav a').length,
    }))()`)

    console.log(`\n--- ${route.path} ---`)
    check(`${route.path}: title`, state.title === route.title, `got "${state.title}"`)
    if (route.h1) check(`${route.path}: h1`, state.h1 === route.h1, `got "${state.h1}"`)
    // MEASURED ON THE MAIN LANDMARK, not on a <div id="root">. Next renders the
    // body itself and there is no #root to count children of, so the old check
    // read zero on every page of a site that was rendering perfectly.
    //
    // The assertion itself is the important one and it is unchanged: a page
    // whose main landmark is empty is a page that rendered nothing, and on a
    // prerendered site that is the failure that turns a marketing page into a
    // blank screen until JavaScript arrives.
    check(
      `${route.path}: the main landmark has markup`,
      state.mainNodes > 0,
      `nodes: ${state.mainNodes}`,
    )
    check(`${route.path}: chrome is present`, state.hasFooter && state.navLinks === NAV_LINKS, `nav links: ${state.navLinks}`)
    check(
      `${route.path}: no hydration or console errors`,
      errors.length === 0,
      errors.join('\n      '),
    )
    if (route.path === '/thank-you') {
      check('/thank-you: no canonical (it is noindex)', state.canonical === null, String(state.canonical))
      check('/thank-you: no JSON-LD', state.jsonLd === 0, String(state.jsonLd))
    } else {
      check(
        `${route.path}: canonical is the production URL for this route`,
        state.canonical === `${SITE}${route.path}`,
        String(state.canonical),
      )
    }
  }

  // ------------------------------------------------ client-side navigation
  console.log('\n--- client-side navigation ---')
  errors = []
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2200)
  await evaluate(`document.querySelector('.site-nav a[href="/about"]').click()`)
  await wait(900)
  const after = await evaluate(`(() => ({
    path: location.pathname,
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim() ?? null,
  }))()`)
  check('clicking About changes the path without a reload', after.path === '/about', after.path)
  check('the title follows the route', after.title === seo.about.title, after.title)
  check('the body follows the route', after.h1 === H1.about, String(after.h1))
  check('no console errors during navigation', errors.length === 0, errors.join('\n      '))

  // Back button.
  await evaluate(`history.back()`)
  await wait(900)
  const back = await evaluate(`(() => ({ path: location.pathname, h1: document.querySelector('h1')?.textContent?.trim() ?? null }))()`)
  check('back returns to the homepage', back.path === '/' && back.h1 === H1.home, JSON.stringify(back))

  // ------------------------------------------------------------- 404
  console.log('\n--- unknown path ---')
  errors = []
  const res = await fetch(`${BASE}/definitely-not-a-page`)
  const html = await res.text()
  check('unknown path returns HTTP 404', res.status === 404, `status ${res.status}`)
  check('the 404 document is served, not the homepage', html.includes('Page Not Found'), '')

  await send('Page.navigate', { url: `${BASE}/definitely-not-a-page` })
  await wait(1800)
  const nf = await evaluate(`(() => ({
    h1: document.querySelector('h1')?.textContent?.trim() ?? null,
    robots: document.querySelector('meta[name="robots"]')?.content ?? null,
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
  }))()`)
  check('the 404 page renders its own copy', nf.h1 === 'That Page Is Not Here', String(nf.h1))
  check('the 404 page is noindex', /noindex/.test(nf.robots ?? ''), String(nf.robots))
  check('the 404 page has no canonical', nf.canonical === null, String(nf.canonical))
  // A 404 document served with a 404 status is correct, and the browser logs
  // the document request itself. Everything else still has to be clean.
  const realErrors = errors.filter((e) => !/status of 404/.test(e))
  check('the 404 page loads no broken subresources', realErrors.length === 0, realErrors.join('\n      '))

  console.log(`\n${failures === 0 ? 'ALL ROUTE CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)

  ws.close()
  chrome.kill()
  process.exit(failures ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
