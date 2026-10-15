// Interactive smoke test.
//
//   node .arttmp/smoke.mjs [baseUrl]
//
// The suites cover structure, SEO, links, contrast and the form. This one
// covers the things a person actually operates: the mobile menu, the header
// nav, the section links, the logo, the skip link, the FAQ accordion, and the
// homepage rules that only exist once the page is live (the risk band above
// the form and the fragment-free section links). None of
// those is visible to a static check, and a broken one is the difference
// between a site that works and a site that looks like it does.
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
// Unique across the projects on this machine. The sibling suites all copied
// the same default port, and two suites starting at once will happily attach
// to each other's Chrome, which shows up as impossible, mixed-site results.
const PORT = 9416
const BASE = process.argv[2] || 'http://localhost:4180'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

async function main() {
  const chrome = spawn(
    CHROME,
    ['--headless=new', `--remote-debugging-port=${PORT}`, '--disable-gpu', '--no-first-run', 'about:blank'],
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

  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((res, rej) => {
    ws.onopen = res
    ws.onerror = rej
  })

  let id = 0
  const pending = new Map()
  const errors = []
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
      return
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push((m.params.args || []).map((a) => a.value ?? '').join(' '))
    }
    if (m.method === 'Runtime.exceptionThrown') {
      errors.push(`${m.params.exceptionDetails.text} ${m.params.exceptionDetails.exception?.description ?? ''}`.trim())
    }
  }
  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id
      pending.set(i, res)
      ws.send(JSON.stringify({ id: i, method, params }))
    })
  const ev = async (e) =>
    (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result
      ?.result?.value

  await send('Page.enable')
  await send('Runtime.enable')

  // ------------------------------------------------------- desktop nav
  console.log('--- desktop nav ---')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2400)

  const nav = await ev(`[...document.querySelectorAll('.site-nav a')].map((a) => a.textContent.trim())`)
  ok(
    'the nav carries the four expected links in order',
    JSON.stringify(nav) === JSON.stringify(['Home', 'About Us', 'Contact Us', 'FAQ']),
    JSON.stringify(nav),
  )

  for (const [label, path] of [['About', '/about'], ['FAQ', '/faq'], ['Contact', '/contact']]) {
    await ev(`document.querySelector('.site-nav a[href="${path}"]').click()`)
    await wait(700)
    ok(`nav "${label}" goes to ${path}`, (await ev('location.pathname')) === path, await ev('location.pathname'))
  }

  await ev(`document.querySelector('.site-header__brand').click()`)
  await wait(700)
  ok('logo returns to the homepage', (await ev('location.pathname')) === '/', await ev('location.pathname'))

  // --------------------------------------------------- section links
  // The header's "Create Account" button points at the homepage's #register
  // section. It carries a clean "/" href plus a data-scroll target rather
  // than a "#section" href, so the URL bar stays free of fragments, and
  // App.jsx sends the visitor home first when it is clicked from a page where
  // the section does not exist.
  //
  // The nav's own section link is gone: Markets came out of the header, and
  // How It Works is a page in its own right now rather than a homepage anchor.
  console.log('\n--- section links ---')
  const scrollLinks = await ev(`(() => {
    const cta = document.querySelector('.site-header__actions a[data-scroll="#register"]')
    return {
      ctaHref: cta?.getAttribute('href') ?? null,
      ctaLabel: cta?.textContent.trim() ?? null,
      ctaTarget: cta?.getAttribute('data-scroll') ?? null,
    }
  })()`)
  ok(
    'the header call to action carries a clean "/" href plus data-scroll',
    scrollLinks?.ctaHref === '/' && scrollLinks?.ctaTarget === '#register',
    JSON.stringify(scrollLinks),
  )

  await ev(`document.querySelector('.site-nav a[href="/about"]').click()`)
  await wait(700)
  await ev(`document.querySelector('.site-header__actions a[data-scroll="#register"]').click()`)
  // Polled, not sampled once. The link goes home, waits a beat for the
  // homepage to render, then starts a smooth scroll - and the page sets
  // scroll-behavior: smooth globally, so the scroll is animated. A single read
  // at a fixed delay catches it part way, or at zero if the delay is unlucky,
  // which is how this assertion used to flake at about one run in ten.
  let sectionNav = null
  for (let i = 0; i < 20; i++) {
    await wait(250)
    sectionNav = await ev(`(() => {
      const section = document.getElementById('register')
      return {
        path: location.pathname,
        hash: location.hash,
        scrollY: Math.round(window.scrollY),
        sectionTop: section ? Math.round(section.getBoundingClientRect().top) : null,
      }
    })()`)
    if (sectionNav?.sectionTop !== null && sectionNav?.sectionTop >= 0 && sectionNav?.sectionTop < 200) break
  }
  ok('clicking a section link from /about goes home without a fragment in the URL', sectionNav?.path === '/' && sectionNav?.hash === '', JSON.stringify(sectionNav))
  // The threshold is the section's distance from the top of the viewport and
  // nothing else. It used to require scrollY > 200, then > 100, and both were
  // really asking "did the page scroll far enough", which is a question about
  // where the target happens to sit rather than about whether the click worked.
  // The header's call to action targets #register, which is now inside the hero
  // about 65px down, so any scroll floor above that fails a scroll that worked.
  //
  // What the check is for: after clicking a section link from another page, the
  // page is home and the section is at or near the top of the viewport.
  ok(
    'and the section is scrolled into view',
    sectionNav?.sectionTop !== null && sectionNav?.sectionTop >= 0 && sectionNav?.sectionTop < 200,
    JSON.stringify(sectionNav),
  )

  // --------------------------------------------------- skip link
  console.log('\n--- skip link ---')
  const skip = await ev(`(() => {
    const el = document.querySelector('.skip-link')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { offscreen: r.top < 0, targetsMain: el.getAttribute('href') === '#main', mainExists: Boolean(document.getElementById('main')) }
  })()`)
  ok('skip link exists, is hidden until focus, and targets #main', skip?.offscreen && skip?.targetsMain && skip?.mainExists, JSON.stringify(skip))

  // ------------------------------------------------- homepage ordering
  console.log('\n--- homepage ordering ---')
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2400)

  // THE RISK IS NO LONGER ABOVE THE FORM, AND THAT IS A KNOWN DECISION.
  //
  // These three checks used to assert that the element with id="risk" came
  // before, and sat above, form#registration-form. That was expressible while
  // the form was near the foot of the page. The 2026-10-14 brief moved the form
  // into the hero, which is the first section, so nothing can be above it; a one
  // sentence risk strip was put directly over the form card to keep the rule,
  // and the operator asked for it to be removed on 2026-10-14.
  //
  // What is asserted instead is that the warning is still on the page in the two
  // places it can be: the footer band, which is on every page, and the safety
  // section on the homepage. verify-ssg.mjs carries the same pair for the built
  // HTML.
  //
  // The form carries its own id, distinct from the #register element that
  // wraps it. They were both "register" once, which is a duplicate id on the
  // page - invalid, and enough to make getElementById return the wrong thing.
  const order = await ev(`(() => {
    const form = document.querySelector('form#registration-form')
    const footerNote = document.querySelector('.risk-note')
    const safety = document.getElementById('safety')
    const idRegister = document.querySelectorAll('[id="register"]').length
    return {
      form: Boolean(form),
      footerNote: Boolean(footerNote),
      safety: Boolean(safety),
      registerIds: idRegister,
      registerWrapsForm: Boolean(form && form.closest('[id="register"]')),
    }
  })()`)
  ok(
    'the registration form exists and sits under the #register scroll target',
    order?.form === true && order?.registerWrapsForm === true && order?.registerIds === 1,
    JSON.stringify(order),
  )
  ok(
    'the trading risk warning is on the homepage in the footer and the safety section',
    order?.footerNote === true && order?.safety === true,
    JSON.stringify(order),
  )

  // --------------------------------------------------- link handling
  // App.jsx intercepts internal links with one delegated handler. External,
  // mailto and tel links are left entirely alone. Each probe click is
  // dispatched on a temporary anchor; a window-bubble listener stops the
  // default action afterwards, so the page never actually navigates away.
  const linkHandling = await ev(`(() => {
    const results = {}
    for (const href of ['https://example.com/', 'mailto:hello@example.com', 'tel:+61412345678']) {
      const a = document.createElement('a')
      a.href = href
      a.textContent = 'probe'
      document.body.appendChild(a)
      let prevented = null
      const guard = (event) => {
        prevented = event.defaultPrevented
        event.preventDefault()
      }
      window.addEventListener('click', guard)
      a.click()
      window.removeEventListener('click', guard)
      a.remove()
      results[href] = prevented
    }
    return results
  })()`)
  ok(
    'external, mail and phone links are left to the browser',
    linkHandling && ['https://example.com/', 'mailto:hello@example.com', 'tel:+61412345678'].every((h) => linkHandling[h] === false),
    JSON.stringify(linkHandling),
  )

  // ------------------------------------------------------- legacy paths
  // Old paths are 301'd to the homepage by the edge, so a stale link, a
  // bookmark or an old search result still lands somewhere real - and a
  // crawler is told the URL moved rather than being handed a 404 page it has
  // to interpret. The local server reads the same rules from vercel.json.
  //
  // This used to be a client side rescue, which meant the 404 document was
  // served first and React then hydrated the homepage onto it. The visible
  // 404 flash and the hydration error that came with it are gone with the
  // rescue, and the check below is what proves it.
  console.log('\n--- legacy paths ---')
  // Each old path and where it should land now.
  //
  // This build has no register page of its own: the operator asked for the
  // homepage, About, Contact, FAQ and the legal documents, so every legacy path
  // resolves to the homepage, which is where the registration form actually
  // lives at #register. That is a stronger outcome than a redirect to a stub,
  // and the form assertion below is what proves the landing is real rather than
  // just the right URL bar.
  const LEGACY = [
    { from: '/platform', to: '/', form: 'registration-form' },
    { from: '/pricing', to: '/', form: 'registration-form' },
    { from: '/login', to: '/', form: 'registration-form' },
    { from: '/sign-up', to: '/', form: 'registration-form' },
    { from: '/signup', to: '/', form: 'registration-form' },
    { from: '/register', to: '/', form: 'registration-form' },
    { from: '/get-started', to: '/', form: 'registration-form' },
  ]

  for (const { from, to, form } of LEGACY) {
    await send('Page.navigate', { url: `${BASE}${from}` })
    // Navigation follows the 301, so the landing is polled for rather than
    // assumed at a fixed delay.
    let state = null
    for (let i = 0; i < 24; i++) {
      await wait(250)
      state = await ev(
        `({ path: location.pathname, form: Boolean(document.querySelector('form#${form}')) })`,
      )
      if (state?.path === to && state?.form) break
    }
    ok(
      `${from} lands on ${to} with a clean URL and its form`,
      state?.path === to && state?.form === true,
      JSON.stringify(state),
    )
  }

  // Everything else is the 404 page, at the address the visitor asked for.
  console.log('\n--- unknown path ---')
  await send('Page.navigate', { url: `${BASE}/definitely-not-a-page` })
  let unknown = null
  for (let i = 0; i < 24; i++) {
    await wait(250)
    unknown = await ev(`(() => ({
      path: location.pathname,
      code: document.querySelector('.notfound__code')?.textContent.trim() ?? null,
      home: Boolean(document.querySelector('form#registration-form')),
    }))()`)
    if (unknown?.code === '404') break
  }
  ok('an unknown path renders the 404 page', unknown?.code === '404' && unknown?.home === false, JSON.stringify(unknown))
  ok('the unknown path keeps its address', unknown?.path === '/definitely-not-a-page', JSON.stringify(unknown))

  // ------------------------------------------------------- mobile menu
  console.log('\n--- mobile menu ---')
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true })
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2400)

  ok('menu is closed to start', !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)))
  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(400)
  ok('the burger opens the menu', await ev(`(() => {
    const el = document.querySelector('.mobile-nav')
    return Boolean(el) && !el.hasAttribute('hidden') && el.getBoundingClientRect().height > 0
  })()`))
  ok('burger reports aria-expanded=true', (await ev(`document.querySelector('.site-header__toggle')?.getAttribute('aria-expanded')`)) === 'true')

  // The panel is a dropdown inside the sticky header, not a full screen
  // overlay, so there is no scrim and no scroll lock: the page behind stays
  // scrollable, and the body never picks up the lock class the legal modals
  // use.
  const unlocked = await ev(`(() => ({
    lockClass: document.body.classList.contains('is-locked'),
    htmlOverflow: document.documentElement.style.overflow,
    bodyOverflow: getComputedStyle(document.body).overflow,
  }))()`)
  ok('the page behind stays scrollable while the menu is open', !unlocked?.lockClass && unlocked?.htmlOverflow !== 'hidden' && unlocked?.bodyOverflow !== 'hidden', JSON.stringify(unlocked))

  await ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await wait(400)
  ok('Escape closes the menu', !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)))

  // The page sets scroll-behavior: smooth, so an explicit "instant" is what
  // makes this a plain check of scrollability rather than a race with an
  // animation.
  await ev(`window.scrollTo({ top: 400, behavior: 'instant' })`)
  await wait(300)
  ok('the page scrolls once the menu is closed', (await ev('Math.round(window.scrollY)')) > 0, String(await ev('Math.round(window.scrollY)')))
  await ev(`window.scrollTo({ top: 0, behavior: 'instant' })`)
  await wait(300)

  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(400)
  await ev(`document.querySelector('.mobile-nav a[href="/faq"]').click()`)
  await wait(800)
  ok('a menu link navigates and closes the menu', (await ev('location.pathname')) === '/faq' && !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)), await ev('location.pathname'))

  // Back on the homepage, where tapping "Home" changes no route at all - the
  // case that used to leave the menu open over the page it had just scrolled.
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2300)
  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(400)
  await ev(`document.querySelector('.mobile-nav a[href="/"]').click()`)
  await wait(500)
  ok('tapping Home from the homepage closes the menu', !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)))

  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(400)
  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(400)
  ok('tapping the burger twice closes it again', !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)))

  // Scrolled mid-page, where the header has to stay stuck to the top of the
  // viewport while the panel opens beneath it.
  console.log('\n--- mobile menu while scrolled ---')
  // Instant, not smooth: the page animates scroll-behavior, and a baseline
  // measured mid-flight would race the animation rather than test the menu.
  // The settle afterwards is for the reveal transitions: while any is still
  // running the browser suppresses scroll anchoring, and the open would
  // shift the content behind by the panel's own height instead.
  await ev(`window.scrollTo({ top: Math.round(document.body.scrollHeight / 2), behavior: 'instant' })`)
  await wait(2500)
  const beforeOpen = await ev(`(() => {
    const sections = [...document.querySelectorAll('main section')]
    const midY = window.innerHeight / 2
    const marker =
      sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= midY && r.bottom >= midY }) ??
      sections.find((s) => s.getBoundingClientRect().bottom > 0) ??
      sections[0]
    window.__smokeMarker = marker
    return { scrollY: Math.round(window.scrollY), markerTop: Math.round(marker.getBoundingClientRect().top), marker: marker.id || marker.className }
  })()`)
  await ev(`document.querySelector('.site-header__toggle').click()`)
  await wait(500)
  const midOpen = await ev(`(() => {
    const header = document.querySelector('.site-header').getBoundingClientRect()
    const drawer = document.querySelector('.mobile-nav').getBoundingClientRect()
    const marker = window.__smokeMarker
    return {
      headerTop: Math.round(header.top),
      headerVisible: header.bottom > 0,
      scrollY: Math.round(window.scrollY),
      markerTop: marker ? Math.round(marker.getBoundingClientRect().top) : null,
      drawerTop: Math.round(drawer.top),
      drawerVisible: drawer.top < window.innerHeight && drawer.bottom > 0,
    }
  })()`)
  // The header floats a few pixels below the top of the viewport rather than
  // sitting flush against it, which is deliberate: it is a rounded bar with a
  // shadow, and a floating bar touching the edge of the screen stops reading as
  // floating. So the check is "pinned near the top and still on screen" rather
  // than "exactly at zero". The upper bound is the thing that matters - if the
  // header ever scrolls away with the page, this reads a large number or a
  // negative one and still fails.
  ok(
    'the header is still at the top of the viewport when the menu opens mid-page',
    midOpen?.headerTop >= 0 && midOpen?.headerTop <= 20 && midOpen?.headerVisible,
    JSON.stringify(midOpen),
  )
  ok('the menu panel is on screen', midOpen?.drawerVisible && midOpen?.drawerTop < 200, JSON.stringify(midOpen))
  // The header is sticky, so the panel is added to the header's own box and
  // the content below it must not move: the visitor keeps the place on the
  // page they were reading.
  ok('opening the menu does not move what the visitor was looking at', Math.abs(midOpen?.markerTop - beforeOpen?.markerTop) <= 2, `before ${JSON.stringify(beforeOpen)}, after ${midOpen?.markerTop}`)

  // A tap on the panel itself is inside the header, so it must not close it.
  await ev(`document.querySelector('.mobile-nav').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`)
  await wait(300)
  ok('a tap inside the panel does not close it', await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`))

  // There is no scrim to catch a tap, so a tap anywhere outside the header is
  // the thing that has to close it.
  await ev(`document.querySelector('main').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`)
  await wait(400)
  ok('a tap outside the header closes the menu', !(await ev(`Boolean(document.querySelector('.mobile-nav:not([hidden])'))`)))
  const afterOutside = await ev(`(() => ({
    lockClass: document.body.classList.contains('is-locked'),
    htmlOverflow: document.documentElement.style.overflow,
  }))()`)
  ok('the page behind is still scrollable after the outside tap', !afterOutside?.lockClass && afterOutside?.htmlOverflow !== 'hidden', JSON.stringify(afterOutside))

  // ------------------------------------------------------- FAQ accordion
  console.log('\n--- FAQ accordion ---')
  await send('Page.navigate', { url: `${BASE}/faq` })
  await wait(2400)
  const acc = await ev(`(() => {
    const btns = [...document.querySelectorAll('.faq__q button')]
    btns[0].click()
    return { count: btns.length }
  })()`)
  await wait(400)
  const opened = await ev(`(() => {
    const btns = [...document.querySelectorAll('.faq__q button')]
    const panels = [...document.querySelectorAll('.faq__a')]
    return {
      first: btns[0].getAttribute('aria-expanded'),
      second: btns[1].getAttribute('aria-expanded'),
      hiddenPanels: panels.filter((p) => p.hasAttribute('hidden')).length,
    }
  })()`)

  ok(`${acc?.count} questions render`, (acc?.count ?? 0) > 5, String(acc?.count))
  ok('the first question opens', opened?.first === 'true' && opened?.second === 'false' && opened?.hiddenPanels === (acc?.count ?? 0) - 1, JSON.stringify(opened))

  await ev(`document.querySelectorAll('.faq__q button')[1].click()`)
  await wait(400)
  const after = await ev(`(() => {
    const btns = [...document.querySelectorAll('.faq__q button')]
    const panels = [...document.querySelectorAll('.faq__a')]
    return {
      first: btns[0].getAttribute('aria-expanded'),
      second: btns[1].getAttribute('aria-expanded'),
      hiddenPanels: panels.filter((p) => p.hasAttribute('hidden')).length,
      visibleText: panels.filter((p) => !p.hasAttribute('hidden')).map((p) => p.textContent.slice(0, 24)),
    }
  })()`)

  ok('opening one closes the other', after?.first === 'false' && after?.second === 'true', JSON.stringify(after))
  ok('exactly one panel is visible', after?.hiddenPanels === (acc?.count ?? 0) - 1, JSON.stringify(after))

  // ------------------------------------------------------- end to end
  console.log('\n--- console ---')
  // No exemptions. An error anywhere in the run is a failure, which is only
  // possible because the legacy paths are 301'd at the edge rather than being
  // rescued on the client - that rescue used to hydrate the homepage onto the
  // 404 document and throw React error #418 every time.
  ok('no console errors during the whole run', errors.length === 0, errors.slice(0, 3).join('\n      '))

  console.log(`\n${failures === 0 ? 'ALL SMOKE CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  process.exitCode = failures ? 1 : 0
  ws.close()
  chrome.kill()
}

main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
