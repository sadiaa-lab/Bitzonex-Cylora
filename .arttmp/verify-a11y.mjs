// Accessibility verification against the built out/.
//
// The contrast checks recompute the WCAG ratio from the CSS custom properties
// as the browser actually resolved them, rather than trusting the token block
// in index.css - if a token is edited and nothing else is, this is what
// notices.
//
// Also covers reduced motion (the failure mode where content stays invisible)
// and the phone country picker: a trigger button plus a hand written listbox,
// built to show a flag in every row (something the OS drawn native select
// popup cannot do) and to stay inside the form on small screens.
//
//   node .arttmp/verify-a11y.mjs [baseUrl]
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9344
const BASE = process.argv[2] || 'http://localhost:4180'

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
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result?.exceptionDetails) return { __error: r.result.exceptionDetails.exception?.description }
    return r.result?.result?.value
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  // The phone field pre-selects its country from the browser's own timezone,
  // so a visitor to this site defaulting to Australia is only exercised when
  // the clock says Australia/Sydney.
  await send('Emulation.setTimezoneOverride', { timezoneId: 'Australia/Sydney' })
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2500)

  // ------------------------------------------------------- contrast
  console.log('--- contrast (recomputed from the resolved custom properties) ---')
  const contrast = await evaluate(`(() => {
    const cs = getComputedStyle(document.documentElement)
    const v = (name) => cs.getPropertyValue(name).trim()

    const rgb = (hex) => {
      hex = hex.replace('#', '')
      if (hex.length === 3) hex = [...hex].map((c) => c + c).join('')
      return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
    }
    const lum = (hex) => {
      const [r, g, b] = rgb(hex).map((x) => {
        x /= 255
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
    // Alpha composite for the translucent copy on the dark bands. Measuring
    // rgba(255,255,255,0.76) as if it were opaque reports a ratio that is
    // never actually painted.
    const blend = (fg, a, bg) => {
      const f = rgb(fg), b = rgb(bg)
      return '#' + f.map((x, i) => Math.round(x * a + b[i] * (1 - a)).toString(16).padStart(2, '0')).join('')
    }

    const t = {
      // The light surfaces text is painted on. --tint is the darkest wash the
      // site paints (the tinted sections), so it is the strict case for
      // anything measured against a background that is not pure white.
      white: v('--surface'), canvas: v('--canvas'), tint: v('--tint'), brand50: v('--brand-50'),
      ink: v('--ink'), slate: v('--slate'), muted: v('--muted'),
      // The brand as text: links, eyebrows, the step numbers, the form title.
      brand600: v('--brand-600'), brand700: v('--brand-700'),
      brand800: v('--brand-800'), brand900: v('--brand-900'),
      brand950: v('--brand-950'),
      // Painted as a button fill on the dark bands. See the pair table.
      amber500: v('--amber-500'),
      // The accent. It is used as a badge label and as an icon, never as body
      // copy, which is why the two entries below carry different thresholds.
      amber300: v('--amber-300'), amber600: v('--amber-600'), amber700: v('--amber-700'),
      badgeBg: v('--amber-50'),
      // The invalid field's border, which SC 1.4.11 applies to.
      down: v('--down'),
      // Market direction on the sample figures. Both are painted as TEXT - the
      // percentage beside each price - so both are held to AA rather than to
      // the 3:1 a stroke colour would need. On the sibling template the brand
      // was red family, which is why this pair needed its own tokens at all;
      // here the brand is blue and the collision is gone, but the pair is
      // kept separate from --down for the reason recorded in src/index.css:
      // a bad form field and a price that went the wrong way are two
      // different signals.
      rise: v('--rise'), fall: v('--fall'),
      // Literals rather than tokens, listed anyway because the site paints
      // them: the field error copy and the server error callout.
      errorText: '#b42318', formErrorText: '#9f1239', errorTint: '#fef3f2',
    }

    // The two dark bands. Each is a gradient, so the pair is measured against
    // its lightest stop, which is the worst case for white text on it.
    const lighter = (a, b) => (lum(a) > lum(b) ? a : b)
    t.riskBand = lighter(v('--brand-900'), v('--brand-950'))
    t.closingBand = lighter(v('--brand-800'), v('--brand-950'))

    // Composited once and named, so the table below reads as the copy it
    // measures rather than as a list of hex codes.
    t.riskTile = blend('#ffffff', 0.05, t.riskBand)   // .risk-band__points li
    t.riskLead = blend('#ffffff', 0.76, t.riskBand)   // .risk-band__lead
    t.riskPoint = blend('#ffffff', 0.72, t.riskTile)  // .risk-band__points p
    t.closingText = blend('#ffffff', 0.78, t.closingBand) // .closing p

    // Every pair the site actually renders, and the threshold each must clear.
    const pairs = [
      // Body copy on the three surfaces it is painted on.
      ['ink', 'white', 4.5], ['ink', 'canvas', 4.5], ['ink', 'tint', 4.5],
      ['slate', 'white', 4.5], ['slate', 'canvas', 4.5], ['slate', 'tint', 4.5], ['slate', 'brand50', 4.5],
      // The small print. This pair is the one that caught a real failure: the
      // original --muted measured 3.5:1 on white and 3.2:1 on the tint.
      ['muted', 'white', 4.5], ['muted', 'canvas', 4.5], ['muted', 'tint', 4.5], ['muted', 'brand50', 4.5],
      // The brand as text: links, eyebrows, the form title, the section heads.
      ['brand600', 'white', 4.5], ['brand600', 'tint', 4.5], ['brand600', 'brand50', 4.5],
      ['brand700', 'white', 4.5], ['brand700', 'brand50', 4.5],
      ['brand800', 'white', 4.5], ['brand800', 'brand50', 4.5],
      ['brand900', 'white', 4.5], ['brand900', 'tint', 4.5],
      // The accent as a badge label on its own pale tint, and as an icon. Icons
      // are graphical objects, so SC 1.4.11's 3:1 applies rather than AA's
      // 4.5:1 - but nothing paints amber-600 as text, so 3:1 is the real bar.
      ['amber700', 'badgeBg', 4.5], ['amber700', 'white', 4.5],
      ['amber600', 'white', 3.0], ['amber600', 'badgeBg', 3.0],
      // The invalid field's border - a control boundary, so 3:1.
      ['down', 'white', 3.0],
      // Market direction on the ticker and the panel, measured on both
      // surfaces those figures sit on.
      ['rise', 'white', 4.5], ['rise', 'canvas', 4.5],
      ['fall', 'white', 4.5], ['fall', 'canvas', 4.5],
      // Error copy, in the field and in the server error callout.
      ['errorText', 'white', 4.5], ['errorText', 'tint', 4.5],
      ['formErrorText', 'errorTint', 4.5],
      // --- on the dark bands ---
      ['white', 'riskBand', 4.5],        // the band heading
      ['riskLead', 'riskBand', 4.5],     // the band lede
      ['riskPoint', 'riskTile', 4.5],    // the point cards
      ['amber300', 'riskBand', 4.5],     // .eyebrow--light
      ['white', 'closingBand', 4.5],     // the closing heading
      ['closingText', 'closingBand', 4.5],
      // --- the primary button ---
      // A flat fill rather than a gradient, so there is one value to check.
      ['white', 'brand600', 4.5],
      // The same button on a dark band, where the fill is the accent instead.
      // A brand button down there is a dark blue shape on a dark blue surface,
      // which is why .closing .btn--primary is overridden in src/index.css.
      ['brand950', 'amber500', 4.5],
    ]
    const out = pairs.map(([f, b, min]) => ({
      pair: f + ' on ' + b, ratio: +ratio(t[f], t[b]).toFixed(2), min,
    }))

    return { tokenPairs: out }
  })()`)

  for (const p of contrast.tokenPairs ?? []) {
    check(`${p.pair} = ${p.ratio}:1 (needs ${p.min})`, p.ratio >= p.min, `measured ${p.ratio}`)
  }

  // Decorative-only tokens must NOT be load-bearing. Recorded, not asserted as
  // a pass - if someone starts using them for text this is where it shows.
  const decorative = await evaluate(`(() => {
    const cs = getComputedStyle(document.documentElement)
    const v = (n) => cs.getPropertyValue(n).trim()
    const rgb = (hex) => { hex = hex.replace('#',''); if (hex.length === 3) hex = [...hex].map(c => c+c).join(''); return [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)) }
    const lum = (hex) => { const [r,g,b] = rgb(hex).map(x => { x/=255; return x<=0.03928 ? x/12.92 : Math.pow((x+0.055)/1.055,2.4) }); return 0.2126*r+0.7152*g+0.0722*b }
    const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05) }
    // --line is a translucent hairline, so it is composited onto white before
    // it is measured. Feeding rgba() straight to a hex parser reports NaN and
    // the note reads as a pass nobody checked.
    //
    // The base colour is --ink, and it is spelled out here because a hex parser
    // cannot take rgba(10, 37, 48, 0.1) directly. If --ink moves, this moves;
    // the assertion it feeds is a NOTE rather than a pass, so a stale value
    // here cannot report a false green.
    const lineOnWhite = '#' + [0.1, 0.1, 0.1].map((_, i) =>
      Math.round([10, 37, 48][i] * 0.1 + 255 * 0.9).toString(16).padStart(2, '0')).join('')

    return {
      amber500OnWhite: +ratio(v('--amber-500'), v('--surface')).toFixed(2),
      brand200OnWhite: +ratio(v('--brand-200'), v('--surface')).toFixed(2),
      lineOnWhite: +ratio(lineOnWhite, v('--surface')).toFixed(2),
    }
  })()`)
  console.log(
    `\nNOTE  amber-500 on white = ${decorative.amber500OnWhite}:1 and brand-200 on white = ${decorative.brand200OnWhite}:1,`,
    '\n      both below 4.5, which is why neither is used for text. They are fills, dots and rules only.',
    `\n      --line composited on white = ${decorative.lineOnWhite}:1, so it is a decorative hairline and not a control`,
    '\n      boundary. The pair table above holds the real control edge (--down, on an invalid field) to 3:1 instead.',
  )

  // ------------------------- text meant to be hidden actually is hidden
  //
  // THE MIRROR OF THE CHECK BELOW, and it exists because the mistake it catches
  // actually shipped. `.sr-only` is a utility class for text that belongs to a
  // screen reader and not to the page - the caption on the comparison table, for
  // one. One of the wholesale stylesheet rewrites during the redesign dropped the
  // rule and left the class in the markup, so the caption rendered as ordinary
  // text sitting above the table in full view.
  //
  // Nothing failed. The suite checks contrast, tap targets and text size, and an
  // element being VISIBLE breaks none of them. The general shape of this bug is
  // worth the check: a class in the markup that nothing defines fails silently,
  // the markup still looks right, and the page is wrong.
  console.log('\n--- text hidden on purpose is hidden ---')
  const exposed = await evaluate(`(() => {
    const out = []
    for (const el of document.querySelectorAll('.sr-only, .hp')) {
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      // The honeypot is moved off screen rather than clipped, so a large
      // negative left offset is a pass for it. .sr-only is clipped in place.
      const offscreen = r.right < 0 || r.left > window.innerWidth
      const clipped = r.width <= 2 && r.height <= 2
      const hidden = cs.display === 'none' || cs.visibility === 'hidden' || cs.clipPath === 'inset(50%)'
      if (!(offscreen || clipped || hidden)) {
        out.push(el.className + ' is ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' at ' + Math.round(r.left) + ',' + Math.round(r.top))
      }
    }
    return out
  })()`)
  const exposedList = exposed ?? []
  check(
    `every .sr-only and .hp element is genuinely hidden (${exposedList.length} exposed)`,
    exposedList.length === 0,
    exposedList.join('; '),
  )

  // ------------------------------------ text is actually visible anywhere
  //
  // A logo with a white fill on the light footer is invisible in a screenshot
  // and passes every structural check. This walks visible text, resolves the
  // background behind it by climbing until an opaque ancestor, and flags
  // anything below 2:1 - far under AA, and the signature of "cannot be read".
  //
  // This site paints its bands and buttons with gradients, and a gradient is
  // background-image, not background-color - climbing for a colour alone walks
  // past the risk band and reports white text on white. So the gradient's
  // stops are collected as candidate backgrounds; a flag means the text clears
  // 2:1 against none of them.
  console.log('\n--- no invisible text ---')
  const invisible = await evaluate(`(() => {
    // Chrome serializes a color-mix() result as rgb() with 0-1 floats rather
    // than 0-255 integers, so both ranges have to be understood or a very
    // light background reads as near-black.
    const rgb = (s) => {
      const m = s.match(/[\\d.]+/g)
      if (!m) return null
      const v = m.slice(0, 3).map(Number)
      if (v.length < 3) return null
      return v.every((x) => x <= 1) ? v.map((x) => Math.round(x * 255)) : v
    }
    const lum = ([r, g, b]) => {
      const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const ratio = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
    const alpha = (s) => { const m = s.match(/[\\d.]+/g); return m && m.length > 3 ? Number(m[3]) : 1 }

    const bgsBehind = (el) => {
      let node = el
      while (node && node !== document.documentElement.parentNode) {
        const cs = getComputedStyle(node)
        const c = rgb(cs.backgroundColor)
        if (c && alpha(cs.backgroundColor) > 0.5) return [c]
        const stops = (cs.backgroundImage.match(/rgba?\\([^)]+\\)/g) || []).map(rgb).filter(Boolean)
        if (stops.length) return stops
        node = node.parentElement
      }
      return [[255, 255, 255]]
    }

    const bad = []
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
      if (!own) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.15) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (el.closest('[aria-hidden="true"]')) continue
      // Screen-reader-only text is hidden on purpose - it is clipped to 1px
      // rather than display:none, so it survives the guards above. Colours
      // there are inherited and carry no meaning.
      if (el.closest('.sr-only, .visually-hidden')) continue
      // Honeypot: off-screen by design, never meant to be read by anyone.
      if (el.closest('.hp')) continue

      const fg = rgb(cs.color)
      if (!fg || alpha(cs.color) < 0.5) continue
      // The candidate background that suits the text best. A flag below means
      // the text fails against every backdrop it could be painted on.
      const best = bgsBehind(el)
        .map((bg) => ({ bg, cr: ratio(fg, bg) }))
        .sort((a, b) => b.cr - a.cr)[0]
      if (best.cr < 2) {
        bad.push({
          selector: el.className || el.tagName,
          text: el.textContent.trim().slice(0, 40),
          color: cs.color,
          bg: 'rgb(' + best.bg.join(', ') + ')',
          ratio: +best.cr.toFixed(2),
        })
      }
    }
    return bad.slice(0, 10)
  })()`)

  check(
    'no text renders at under 2:1 against its background',
    !invisible || invisible.length === 0,
    JSON.stringify(invisible, null, 2),
  )

  // ------------------------------------------- focus visibility + names
  console.log('\n--- focus, names and landmarks ---')
  const a11y = await evaluate(`(() => {
    const out = {}
    out.skipLink = Boolean(document.querySelector('.skip-link'))
    out.mainLandmark = Boolean(document.querySelector('main#main'))
    out.headerLandmark = Boolean(document.querySelector('header'))
    out.footerLandmark = Boolean(document.querySelector('footer'))
    out.htmlLang = document.documentElement.lang
    out.imagesWithoutAlt = [...document.querySelectorAll('img')].filter((i) => i.alt === null || i.alt === undefined).length
    out.iconOnlyButtonsUnlabelled = [...document.querySelectorAll('button')].filter((b) => {
      const hasText = b.textContent.trim().length > 0
      const hasLabel = b.getAttribute('aria-label') || b.getAttribute('aria-labelledby')
      return !hasText && !hasLabel
    }).length
    out.inputsWithoutLabel = [...document.querySelectorAll('form input:not([type=hidden])')].filter((el) => {
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return false
      return !document.querySelector('label[for="' + el.id + '"]')
    }).map((el) => el.id || el.name)
    // Every interactive element must actually be reachable.
    out.unreachable = [...document.querySelectorAll('a[href], button, input, select')]
      .filter((el) => el.tabIndex < 0 && !el.disabled && !el.closest('[aria-hidden="true"]'))
      .length
    return out
  })()`)

  check('skip link exists', a11y.skipLink)
  check('main landmark with id', a11y.mainLandmark)
  check('header and footer landmarks', a11y.headerLandmark && a11y.footerLandmark)
  check('html lang is en-AU', a11y.htmlLang === 'en-AU', a11y.htmlLang)
  check('every img has an alt attribute', a11y.imagesWithoutAlt === 0, `${a11y.imagesWithoutAlt} missing`)
  check('no unlabelled icon-only buttons', a11y.iconOnlyButtonsUnlabelled === 0, `${a11y.iconOnlyButtonsUnlabelled}`)
  check('every form input has a label', a11y.inputsWithoutLabel.length === 0, a11y.inputsWithoutLabel.join(', '))
  // The honeypot is the one control that must NOT be reachable, and it is
  // already excluded from this count by its aria-hidden ancestor.
  check(
    'every reachable-looking control is actually reachable',
    a11y.unreachable === 0,
    `${a11y.unreachable} unreachable`,
  )
  const honeypot = await evaluate(`(() => {
    const el = document.querySelector('.hp input')
    if (!el) return null
    return {
      tabIndex: el.tabIndex,
      hiddenFromAT: el.closest('[aria-hidden="true"]') !== null,
      offscreen: el.getBoundingClientRect().left < 0,
      labelled: Boolean(document.querySelector('label[for="' + el.id + '"]')),
    }
  })()`)
  check('the honeypot is kept out of the tab order', honeypot?.tabIndex === -1, JSON.stringify(honeypot))
  check('the honeypot is hidden from assistive tech', honeypot?.hiddenFromAT === true, JSON.stringify(honeypot))
  check('the honeypot is off-screen rather than display:none', honeypot?.offscreen === true, JSON.stringify(honeypot))
  check('the honeypot is still labelled (bots read labels)', honeypot?.labelled === true, JSON.stringify(honeypot))

  // ------------------------------------------------------ reduced motion
  console.log('\n--- reduced motion ---')
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  })
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2500)

  const rm = await evaluate(`(() => {
    const all = [...document.querySelectorAll('.reveal')]
    return {
      total: all.length,
      hidden: all.filter((el) => getComputedStyle(el).opacity !== '1').length,
      transitioning: all.filter((el) => getComputedStyle(el).transitionDuration !== '0s' && getComputedStyle(el).transitionDuration !== '0.01ms').length,
    }
  })()`)
  check(
    `every reveal is visible under reduced motion (${rm.total} elements)`,
    rm.hidden === 0,
    `${rm.hidden} still at opacity < 1 - the html.js .reveal rule is out-specifying the override`,
  )

  // Scroll the page and confirm nothing hides itself on the way.
  await evaluate(`(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.7) {
      window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40))
    }
  })()`)
  const rmAfter = await evaluate(
    `[...document.querySelectorAll('.reveal')].filter((el) => getComputedStyle(el).opacity !== '1').length`,
  )
  check('nothing hides again after scrolling', rmAfter === 0, `${rmAfter} hidden`)

  await send('Emulation.setEmulatedMedia', { features: [] })

  // ------------------------------------------- phone country picker
  //
  // The picker is a trigger button plus a real listbox. The native <select> it
  // replaced was swapped out on 2026-12-23 because the OS drawn popup shows no
  // flags in its options and positions itself off the right side of the form
  // on small screens - neither is fixable from markup. The contract worth
  // asserting is the one the listbox now carries: the control exists, is
  // named, lists every country with a flag in each row, is reachable from the
  // keyboard, opens and closes, and repaints the field when a country is
  // chosen.
  console.log('\n--- phone country picker ---')
  await send('Page.navigate', { url: `${BASE}/` })
  await wait(2200)

  const pickerState = await evaluate(`(() => {
    const el = document.querySelector('.phone__trigger')
    return {
      exists: Boolean(el),
      label: el?.getAttribute('aria-label') ?? null,
      hasPopup: el?.getAttribute('aria-haspopup') ?? null,
      expanded: el?.getAttribute('aria-expanded') ?? null,
      tabIndex: el?.tabIndex ?? null,
    }
  })()`)

  check('the country picker exists', pickerState.exists)
  check(
    'the picker carries an accessible name',
    pickerState.label === 'Country dialling code',
    String(pickerState.label),
  )
  check(
    'the picker declares itself a closed listbox',
    pickerState.hasPopup === 'listbox' && pickerState.expanded === 'false',
    JSON.stringify(pickerState),
  )

  // Keyboard reachability: it is in the tab order and takes focus itself.
  await evaluate(`document.querySelector('.phone__trigger')?.focus()`)
  check(
    'the picker is reachable by keyboard',
    pickerState.tabIndex >= 0
      && (await evaluate(`document.activeElement === document.querySelector('.phone__trigger')`)),
  )

  // The timezone override above is Australia/Sydney, so the field should have
  // started on AU without any network lookup.
  check(
    'the field starts on Australia (the timezone hint, not an IP lookup)',
    (await evaluate(`document.querySelector('.phone__dial')?.textContent?.trim()`)) === '+61'
      && (await evaluate(`document.getElementById('phone')?.placeholder`)) === '412 345 678',
  )
  check(
    'the flag shown is the AU one, decorative (alt="")',
    (await evaluate(`document.querySelector('.phone__prefix > .phone__flag')?.getAttribute('src')`)) === '/flags/au.svg'
      && (await evaluate(`document.querySelector('.phone__prefix > .phone__flag')?.getAttribute('alt')`)) === '',
  )

  // Opening the menu: every country listed, each row carrying a flag.
  await evaluate(`document.querySelector('.phone__trigger').click()`)
  await wait(250)
  const menuState = await evaluate(`(() => ({
    options: document.querySelectorAll('.phone__menu [role="option"]').length,
    expanded: document.querySelector('.phone__trigger').getAttribute('aria-expanded'),
    labelled: document.querySelector('.phone__menu').getAttribute('aria-label'),
    hasActiveDesc: Boolean(document.querySelector('.phone__trigger').getAttribute('aria-activedescendant')),
    rowFlags: document.querySelectorAll('.phone__menu [role="option"] .phone__flag').length,
    firstFlag: document.querySelector('.phone__menu [role="option"] .phone__flag')?.getAttribute('src') ?? null,
  }))()`)
  check('the menu lists every country (242 options)', menuState.options === 242, `${menuState.options} option(s)`)
  check(
    'the menu is labelled and the trigger reports it open',
    menuState.expanded === 'true' && menuState.labelled === 'Country dialling code',
    JSON.stringify(menuState),
  )
  check(
    'every row in the open menu carries a flag',
    menuState.rowFlags === 242,
    `${menuState.rowFlags} flags in ${menuState.options} rows`,
  )
  check(
    'the first row is Afghanistan with its flag',
    menuState.firstFlag === '/flags/af.svg',
    String(menuState.firstFlag),
  )

  // The keyboard drives the list while focus stays on the trigger. The state
  // update lands after the event loop, so the read is a separate round trip
  // rather than the same expression as the dispatch.
  const descBefore = await evaluate(`document.querySelector('.phone__trigger').getAttribute('aria-activedescendant')`)
  await evaluate(`document.querySelector('.phone__trigger').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))`)
  await wait(200)
  const descAfter = await evaluate(`document.querySelector('.phone__trigger').getAttribute('aria-activedescendant')`)
  check(
    'ArrowDown moves the keyboard highlight and the trigger reports it',
    Boolean(descBefore) && Boolean(descAfter) && descAfter !== descBefore,
    `before: ${descBefore}, after: ${descAfter}`,
  )

  // Escape closes the menu.
  await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await wait(150)
  check(
    'Escape closes the menu',
    (await evaluate(`document.querySelector('.phone__trigger').getAttribute('aria-expanded')`)) === 'false',
  )

  // A pointer outside the field closes the menu too.
  await evaluate(`document.querySelector('.phone__trigger').click()`)
  await wait(150)
  await evaluate(`document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`)
  await wait(150)
  check(
    'a pointer outside the field closes the menu',
    (await evaluate(`document.querySelector('.phone__trigger').getAttribute('aria-expanded')`)) === 'false',
  )

  // Choosing a country repaints the prefix and the hint.
  const chooseCountry = async (iso) => {
    await evaluate(`document.querySelector('.phone__trigger').click()`)
    await wait(200)
    await evaluate(`(() => {
      const opt = document.querySelector('.phone__opt[data-code=${JSON.stringify(iso)}]')
      if (!opt) return 'missing option'
      opt.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      return true
    })()`)
    await wait(300)
  }

  await chooseCountry('CA')
  check(
    'the dial code follows the selection',
    (await evaluate(`document.querySelector('.phone__dial')?.textContent?.trim()`)) === '+1',
    String(await evaluate(`document.querySelector('.phone__dial')?.textContent?.trim()`)),
  )
  check(
    'the placeholder follows the selection',
    (await evaluate(`document.getElementById('phone')?.placeholder`)) === '(416) 123-4567',
    String(await evaluate(`document.getElementById('phone')?.placeholder`)),
  )
  check(
    'the mask follows the selection',
    (await evaluate(`document.querySelector('.phone__input')?.placeholder`)) === '(416) 123-4567',
  )
  check(
    'the flag follows the selection',
    (await evaluate(`document.querySelector('.phone__prefix > .phone__flag')?.getAttribute('src')`)) === '/flags/ca.svg',
    String(await evaluate(`document.querySelector('.phone__prefix > .phone__flag')?.getAttribute('src')`)),
  )

  // ------------------------------------------------- pasted international
  console.log('\n--- pasted numbers re-point the flag ---')
  const paste = async (text) => {
    // Back to Australia first, the way the old flow re-picked it from the
    // list: a pasted number only ever moves the flag when it carries another
    // country's code.
    await chooseCountry('AU')
    await evaluate(`(() => {
      const el = document.getElementById('phone')
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(el, ${JSON.stringify(text)})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    })()`)
    await wait(250)
    return evaluate(`(() => ({
      dial: document.querySelector('.phone__dial')?.textContent?.trim(),
      value: document.getElementById('phone')?.value,
    }))()`)
  }

  for (const [input, expectDial] of [
    ['+61412345678', '+61'],
    ['61412345678', '+61'],
  ]) {
    const r = await paste(input)
    check(`pasting "${input}" keeps the AU flag`, r.dial === expectDial, JSON.stringify(r))
    check(`pasting "${input}" normalises to a national number`, !r.value.startsWith('+'), JSON.stringify(r))
  }

  console.log(`\n${failures === 0 ? 'ALL A11Y CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)

  ws.close()
  chrome.kill()
  process.exit(failures ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
