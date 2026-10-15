// Headless visual + structural check over CDP.
//
// Spawns Chrome with a remote debugging port and drives the page directly,
// the same approach the sibling projects use in their .arttmp/ harnesses.
// Reports console errors, then dumps what actually rendered so a broken tree
// is obvious without opening a browser.
//
//   node .arttmp/check.mjs [url] [outfile.png]
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9341
const URL = process.argv[2] || 'http://localhost:5173/'
const SHOT = process.argv[3] || '.arttmp/shots/check.png'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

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
  const errors = []
  const warnings = []

  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
      return
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      errors.push(`EXCEPTION: ${d.text} ${d.exception?.description ?? ''}`.trim())
    } else if (m.method === 'Log.entryAdded') {
      const e = m.params.entry
      if (e.level === 'error') errors.push(`LOG: ${e.text}`)
      else if (e.level === 'warning') warnings.push(e.text)
    } else if (m.method === 'Runtime.consoleAPICalled') {
      const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
      if (m.params.type === 'error') errors.push(`CONSOLE: ${text}`)
      else if (m.params.type === 'warning') warnings.push(text)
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
  await send('Log.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send('Page.navigate', { url: URL })
  await wait(3200)

  const report = await evaluate(`(() => {
    const $ = (s) => document.querySelector(s)
    const txt = (s) => $(s)?.textContent?.trim() ?? null

    const inputs = [...document.querySelectorAll('form input')].map((el) => ({
      id: el.id, name: el.name, type: el.type,
      autocomplete: el.getAttribute('autocomplete'),
      required: el.required,
      inTabOrder: el.tabIndex >= 0,
    }))

    return {
      title: document.title,
      h1: txt('h1'),
      canonical: $('link[rel="canonical"]')?.href ?? null,
      robots: $('meta[name="robots"]')?.content ?? null,
      jsonLdBlocks: document.querySelectorAll('script[data-seo-jsonld]').length,
      headerNav: [...document.querySelectorAll('.site-nav a')].map((a) => a.textContent.trim()),
      sections: [...document.querySelectorAll('section')].map((s) => s.id || s.className.split(' ')[0]),
      faqItems: document.querySelectorAll('.faq__item').length,
      riskPoints: document.querySelectorAll('.risk-band__points li').length,
      // The markets table replaced the old card grid, so the row count is the
      // number worth reporting.
      marketRows: document.querySelectorAll('.markets-table tbody tr').length,
      whyReasons: document.querySelectorAll('.why__card').length,
      modeCards: document.querySelectorAll('.mode').length,
      safeItems: document.querySelectorAll('.safe__item').length,
      audienceCards: document.querySelectorAll('.who__card').length,
      formPresent: Boolean($('#firstName') && $('#lastName') && $('#email') && $('#phone')),
      inputs,
      honeypotOffscreen: (() => {
        const hp = $('.hp')
        if (!hp) return null
        const r = hp.getBoundingClientRect()
        return r.left < 0
      })(),
      // The rect and the resolved rule, so a failure here says why rather than
      // just that it is wrong.
      honeypotDebug: (() => {
        const hp = $('.hp')
        if (!hp) return null
        const cs = getComputedStyle(hp)
        const r = hp.getBoundingClientRect()
        return {
          left: Math.round(r.left),
          cssLeft: cs.left,
          position: cs.position,
          display: cs.display,
          offsetParent: hp.offsetParent ? hp.offsetParent.className || hp.offsetParent.tagName : null,
        }
      })(),
      // The risk band has to sit above the form in the document. This is the
      // ordering rule that a reader meets the downside before being asked for
      // a phone number, and it is easy to reverse by moving a component in
      // renderRoute.jsx.
      riskBeforeForm: (() => {
        const risk = $('#risk')
        const form = $('#register')
        if (!risk || !form) return null
        return Boolean(risk.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING)
      })(),
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      revealHidden: [...document.querySelectorAll('.reveal')].filter((el) => getComputedStyle(el).opacity !== '1').length,
      revealTotal: document.querySelectorAll('.reveal').length,
    }
  })()`)

  console.log('URL:', URL)
  console.log(JSON.stringify(report, null, 2))
  console.log('\nCONSOLE ERRORS:', errors.length ? errors : 'none')
  if (warnings.length) console.log('WARNINGS:', warnings.slice(0, 8))

  // Scroll the whole page so every reveal fires, then re-check.
  //
  // The pacing matters. An earlier version stepped a viewport every 60ms and
  // settled for 400ms, which reported most of the page as still hidden - not
  // because the reveal was broken, but because the observer callback and the
  // 0.62s transition had not had time to run. That reads as a page of blank
  // sections, which is the worst possible thing for this check to report
  // wrongly. One viewport every 320ms, then 1.5s to let the last transition
  // finish, is roughly how fast a person actually scrolls.
  await evaluate(`(async () => {
    const step = window.innerHeight * 0.8
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 320))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 1500))
  })()`)

  // Two separate numbers, because they mean different things. `neverRevealed`
  // is content that never appears, which is a bug. `midTransition` is an
  // element that is on its way in, which is not.
  const after = await evaluate(`(() => {
    const all = [...document.querySelectorAll('.reveal')]
    return {
      neverRevealed: all.filter((el) => !el.classList.contains('is-in')).length,
      stillFading: all.filter((el) => el.classList.contains('is-in') && getComputedStyle(el).opacity !== '1').length,
      revealTotal: all.length,
    }
  })()`)
  console.log('REVEAL AFTER SCROLL:', JSON.stringify(after))

  const cap = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
  mkdirSync(SHOT.replace(/[/\\][^/\\]+$/, ''), { recursive: true })
  writeFileSync(SHOT, Buffer.from(cap.result.data, 'base64'))
  console.log('screenshot ->', SHOT)

  ws.close()
  chrome.kill()
  process.exit(errors.length ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
