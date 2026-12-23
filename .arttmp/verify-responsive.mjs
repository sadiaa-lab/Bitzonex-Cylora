// Responsive audit across phone, tablet and desktop widths.
//
//   node .arttmp/verify-responsive.mjs [baseUrl]
//
// Checks the things a screenshot review misses: tap targets too small to hit,
// text too small to read, content clipped inside its own box, and elements
// that overlap each other. Horizontal overflow is already covered by
// shots.mjs; this is about what is legible and hittable once it fits.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
// The sibling copies of this script all ask for 9390, and on this machine
// several suites run at once: a second run cannot bind the port and quietly
// attaches to the first run's browser instead, so the two then navigate one
// page out from under each other. The throwaway profile matters for the same
// reason - without it Chrome shares the default profile with the user's own
// browser, and navigations stall on about:blank.
const PORT = 9420 + Math.floor(Math.random() * 60)
const PROFILE = mkdtempSync(path.join(tmpdir(), 'cdp-responsive-'))
const BASE = process.argv[2] || 'http://localhost:4180'

const WIDTHS = [
  { w: 320, label: 'small phone' },
  { w: 375, label: 'phone' },
  { w: 414, label: 'large phone' },
  { w: 768, label: 'tablet' },
  { w: 1024, label: 'small laptop' },
]

const ROUTES = ['/', '/about', '/contact', '/faq', '/privacy']

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

let failures = 0
function report(label, items, limit = 4) {
  if (!items.length) {
    console.log(`PASS  ${label}`)
    return
  }
  failures++
  console.log(`FAIL  ${label}`)
  for (const i of items.slice(0, limit)) console.log(`        ${i}`)
  if (items.length > limit) console.log(`        ...and ${items.length - limit} more`)
}

async function main() {
  const chrome = spawn(
    CHROME,
    ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--disable-gpu', '--no-first-run', 'about:blank'],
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
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id
      pending.set(i, res)
      ws.send(JSON.stringify({ id: i, method, params }))
    })
  const ev = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result
      ?.result?.value

  await send('Page.enable')
  await send('Runtime.enable')

  for (const { w, label } of WIDTHS) {
    console.log(`\n=== ${w}px (${label}) ===`)
    await send('Emulation.setDeviceMetricsOverride', {
      width: w,
      height: 900,
      deviceScaleFactor: 2,
      mobile: w < 900,
    })

    for (const route of ROUTES) {
      await send('Page.navigate', { url: `${BASE}${route}` })
      await wait(2000)
      await ev(`document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))`)
      await wait(400)

      const audit = await ev(`(() => {
        const label = (el) => {
          const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean)[0] : ''
          return (el.tagName.toLowerCase() + (cls ? '.' + cls : '')).slice(0, 44)
        }

        const visible = (el) => {
          const cs = getComputedStyle(el)
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) return false
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0
        }

        // Tap targets. 32px is the floor rather than the 44px ideal, because
        // this is checking for controls that are genuinely hard to hit.
        const small = []
        for (const el of document.querySelectorAll('a[href], button, input[type="checkbox"], [role="button"]')) {
          if (!visible(el)) continue
          if (el.closest('.sr-only, .hp, .skip-link')) continue
          if (insideSentence(el)) continue
          // A checkbox wrapped in its own label is hit through the label, so
          // the label's box is the real target.
          if (el.type === 'checkbox' && el.closest('label')) continue
          const r = el.getBoundingClientRect()
          if (r.height < 32 || r.width < 24) {
            small.push(label(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))
          }
        }

        function insideSentence(el) {
          // A control that is part of a sentence is reached by reading, not
          // by aiming - the paragraph around it is what the thumb lands on.
          const parent = el.parentElement
          if (!parent) return false
          if (!/^(P|LI|SPAN|DIV)$/.test(parent.tagName)) return false
          return parent.textContent.trim().length > el.textContent.trim().length + 4
        }

        // Text below 12px is unreadable on a phone.
        const tiny = []
        for (const el of document.querySelectorAll('body *')) {
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
          if (!own || !visible(el)) continue
          if (el.closest('.sr-only, .hp')) continue
          const px = parseFloat(getComputedStyle(el).fontSize)
          if (px < 12) tiny.push(label(el) + ' ' + px.toFixed(1) + 'px')
        }

        // Content clipped inside its own box.
        //
        // The screen reader, honeypot, skip link and closed mobile panel
        // utilities hide their content on purpose, and .markets-table thead is
        // on the list for the same reason: below 640px the markets table
        // becomes a stack of blocks and the column header row is visually
        // hidden rather than removed, so a screen reader still announces
        // "Market" and "Examples" for each cell. Clipping is the technique for
        // hiding something from sight while keeping it in the accessibility
        // tree, so it is expected to register here.
        const CLIPS_ON_PURPOSE = '.sr-only, .hp, .skip-link, .mobile-nav[hidden], .markets-table thead, .hero__art, .ticker'
        const clipped = []
        for (const el of document.querySelectorAll('body *')) {
          if (!visible(el)) continue
          if (el.closest(CLIPS_ON_PURPOSE)) continue
          if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible') {
            clipped.push(label(el) + ' ' + el.scrollWidth + ' > ' + el.clientWidth)
          }
        }

        // Anything whose right edge is past the viewport.
        //
        // This is separate from the clipped check above, and it is the one
        // that matters: html has overflow-x: clip, so documentElement's
        // scrollWidth never grows and a section can sit 36px past the screen
        // with every overflow test still reporting zero. Comparing each
        // element's own right edge against innerWidth is what catches it.
        const offscreen = []
        const vw = window.innerWidth
        // .hero__art is the dot grid behind the hero. It is a background
        // texture, so it is built to run past the edges of its box and be
        // clipped by the hero band - that is what makes it read as a texture
        // rather than as a picture with edges. Its child circles therefore
        // report coordinates outside the viewport by design, and the band's
        // overflow:hidden is what keeps them off the screen. The horizontal
        // overflow check in shots.mjs covers the page itself.
        const SKIP_OFFSCREEN = '.sr-only, .hp, .skip-link, .mobile-nav[hidden], .hero__art, .ticker'
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el)
          if (cs.display === 'none' || cs.visibility === 'hidden') continue
          if (el.closest(SKIP_OFFSCREEN)) continue
          const r = el.getBoundingClientRect()
          if (r.width > 0 && r.right > vw + 1) {
            offscreen.push(label(el) + ' +' + Math.round(r.right - vw) + 'px')
          }
        }

        return { small, tiny, clipped, offscreen, vw: window.innerWidth }
      })()`)

      report(`${route} @ ${w}: tap targets >= 32px`, audit.small ?? [])
      report(`${route} @ ${w}: no text under 12px`, audit.tiny ?? [])
      report(`${route} @ ${w}: nothing clipped`, audit.clipped ?? [])
      report(`${route} @ ${w}: nothing past the right edge`, audit.offscreen ?? [])
      // The check above compares every element against window.innerWidth. When
      // a page is wide enough to overflow, that viewport grows to fit it and
      // everything is "inside" again, so the overflow becomes invisible to it.
      // That is how a 339px form sat inside a 280px container on a 320px phone
      // while this suite passed: innerWidth reported 359, so nothing was past
      // an edge that had moved. Asking whether the viewport is still the width
      // we set is the check that sees it.
      report(
        `${route} @ ${w}: the page does not widen the viewport`,
        (audit.vw ?? w) === w ? [] : [`viewport is ${audit.vw}px, asked for ${w}px`],
      )

      // The open country menu, on the two form pages at phone widths. The OS
      // drawn native select it replaced used to open past the right edge of
      // the form here, so the menu's own box is measured against both the
      // viewport and the form it belongs to.
      if ((route === '/' || route === '/contact') && w <= 414) {
        await ev(`document.querySelector('.phone__trigger')?.click()`)
        await wait(300)
        const menu = await ev(`(() => {
          const el = document.querySelector('.phone__menu')
          if (!el) return null
          const r = el.getBoundingClientRect()
          const form = el.closest('form')?.getBoundingClientRect() ?? null
          return {
            left: Math.round(r.left),
            right: Math.round(r.right),
            vw: window.innerWidth,
            formLeft: form ? Math.round(form.left) : null,
            formRight: form ? Math.round(form.right) : null,
            insideViewport: r.left >= -1 && r.right <= window.innerWidth + 1,
            insideForm: form ? r.right <= form.right + 1 && r.left >= form.left - 1 : null,
          }
        })()`)
        report(
          `${route} @ ${w}: the open country menu stays inside the viewport and the form`,
          menu && menu.insideViewport && menu.insideForm !== false
            ? []
            : [`menu box: ${JSON.stringify(menu)}`],
        )
        await ev(`document.querySelector('.phone__trigger')?.click()`)
        await wait(150)
      }
    }
  }

  console.log(`\n${failures === 0 ? 'ALL RESPONSIVE CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  ws.close()
  chrome.kill()
  // Best effort: Chrome may still hold a handle to the profile as it exits,
  // and a leftover temp folder is not worth failing the run over.
  try {
    rmSync(PROFILE, { recursive: true, force: true })
  } catch {
    /* left for the OS temp cleaner */
  }
  process.exit(failures ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
