// Read-only audit probe against a LIVE site.
//
//   node .arttmp/audit-live.mjs https://example.com
//
// Three jobs the ten suites do not do:
//
//   1. measures Core Web Vitals from the field, in the browser, rather than
//      reporting numbers from memory. Lab measurement, not real-user data, and
//      it is labelled as such in the report.
//   2. covers 390px and 1440px, which verify-responsive.mjs does not - it runs
//      320/375/414/768/1024.
//   3. lists every external request the page actually makes, which is the check
//      that a third party tag cannot appear without being seen.
//
// It READS ONLY. No form is submitted, nothing is clicked that navigates, and
// no state is changed anywhere.
import { spawn } from 'node:child_process'

const PORT = 9366
const BASE = process.argv[2]
if (!BASE) {
  console.error('usage: node .arttmp/audit-live.mjs <baseUrl>')
  process.exit(1)
}

const WIDTHS = [320, 375, 390, 768, 1024, 1440]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const chrome = spawn(
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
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
const external = new Set()
const failures = []

ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
    return
  }
  if (m.method === 'Network.responseReceived') {
    const url = m.params.response.url
    try {
      const host = new URL(url).host
      if (host !== new URL(BASE).host) external.add(host)
    } catch {
      /* data: and blob: urls */
    }
  }
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) {
    failures.push(`${m.params.errorText} (${m.params.type})`)
  }
}

const send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id
    pending.set(i, res)
    ws.send(JSON.stringify({ id: i, method, params }))
  })
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { returnByValue: true, expression, awaitPromise: true })
  return r.result?.result?.value
}

await send('Page.enable')
await send('Runtime.enable')
await send('Network.enable')

// ---------------------------------------------------------------- vitals
//
// The observer is installed before navigation and reads buffered entries, so it
// catches an LCP that happened while the page was still loading. Headless
// Chrome has no real network, so these are lab figures and are labelled that
// way. They are still the only measurement available without field data.
console.log('--- core web vitals (lab, headless Chrome) ---')
await send('Page.navigate', { url: BASE })
await wait(1200)
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    window.__vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__vitals.lcp = Math.round(e.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  `,
})
await send('Page.navigate', { url: BASE })
await wait(4200)
// A scroll to the foot and back, which is what triggers the reveal animations
// and is where a layout shift would show up if there is one.
await evaluate('window.scrollTo(0, document.body.scrollHeight)')
await wait(1400)
await evaluate('window.scrollTo(0, 0)')
await wait(800)

const nav = await evaluate(`(() => {
  const n = performance.getEntriesByType('navigation')[0] || {}
  return {
    ttfb: Math.round(n.responseStart || 0),
    domContentLoaded: Math.round(n.domContentLoadedEventEnd || 0),
    load: Math.round(n.loadEventEnd || 0),
    transferKb: Math.round((n.transferSize || 0) / 1024),
  }
})()`)

const vitals = await evaluate(`(() => {
  const v = window.__vitals || {}
  return { lcp: v.lcp || 0, cls: +(v.cls || 0).toFixed(4) }
})()`)

console.log(`  TTFB            ${nav.ttfb} ms`)
console.log(`  DOMContentLoaded ${nav.domContentLoaded} ms`)
console.log(`  Load            ${nav.load} ms`)
console.log(`  LCP             ${vitals.lcp} ms`)
console.log(`  CLS             ${vitals.cls}`)
console.log(`  HTML transfer   ${nav.transferKb} KB`)
console.log(`  INP             not assessed (needs real user interaction data)`)

// ---------------------------------------------------------------- external
console.log('\n--- external hosts requested ---')
const ext = [...external].sort()
console.log(ext.length ? ext.map((h) => `  ${h}`).join('\n') : '  none')

console.log('\n--- failed requests ---')
console.log(failures.length ? failures.map((f) => `  ${f}`).join('\n') : '  none')

// ---------------------------------------------------------------- widths
console.log('\n--- layout at each width ---')
for (const width of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: width <= 480,
  })
  await send('Page.navigate', { url: BASE })
  await wait(2600)
  await evaluate('window.scrollTo(0, document.body.scrollHeight)')
  await wait(900)
  await evaluate('window.scrollTo(0, 0)')
  await wait(400)

  const r = await evaluate(`(() => {
    const vw = document.documentElement.clientWidth
    const past = []
    const small = []
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      if (el.closest('.sr-only, .hp, .skip-link, .mobile-nav[hidden]')) continue
      const b = el.getBoundingClientRect()
      if (b.width > 0 && b.right > vw + 1) {
        past.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' +' + Math.round(b.right - vw))
      }
      if (el.children.length === 0 && el.textContent.trim() && parseFloat(cs.fontSize) < 12) {
        small.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' ' + cs.fontSize)
      }
    }
    const clipped = []
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      if (el.closest('.sr-only, .hp, .skip-link, .mobile-nav[hidden]')) continue
      if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible') {
        clipped.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' ' + el.scrollWidth + '>' + el.clientWidth)
      }
    }
    return {
      vw,
      widens: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth : null,
      past: past.slice(0, 5),
      clipped: clipped.slice(0, 5),
      small: small.slice(0, 5),
    }
  })()`)

  const problems = []
  if (r.widens) problems.push(`widens page to ${r.widens}`)
  if (r.past.length) problems.push(`past right edge: ${r.past.join(', ')}`)
  if (r.clipped.length) problems.push(`clipped: ${r.clipped.join(', ')}`)
  if (r.small.length) problems.push(`text under 12px: ${r.small.join(', ')}`)
  console.log(`  ${String(width).padStart(4)}px  ${problems.length ? problems.join(' | ') : 'clean'}`)
}

ws.close()
chrome.kill()
process.exit(0)
