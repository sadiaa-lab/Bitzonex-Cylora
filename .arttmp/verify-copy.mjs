// Copy rules audit over the built output.
//
//   node .arttmp/verify-copy.mjs
//
// The brief this site was written to has hard rules about the words on the
// page, and every one of them is the kind of thing that erodes silently: one
// "seamless" in a paragraph added six months from now, one em dash pasted in
// from a document, one heading that slipped back to sentence case. None of
// those break the build, and none of them are visible in a screenshot review.
//
// So they are asserted instead. This reads out/, strips it to visible text,
// and checks what is left against the rules.
import { readFileSync } from 'node:fs'
import { ALL_ROUTES, outputMap } from './routes.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')

// Every built page, read off the export rather than listed here. The hand
// written list this replaces had the old `about/index.html` shape in it, and
// when the export started writing `about.html` the suite did not report a
// failure - it threw ENOENT on the first file and took the run down with it,
// which is worse than a red check because the other nine suites never started.
const PAGES = ALL_ROUTES.map((route) => outputMap()[route])

let failures = 0
function ok(label, cond, detail = '') {
  if (!cond) failures++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`)
}

/**
 * Reduce a built page to the text a visitor actually reads.
 *
 * Everything that is not copy has to go first, or the audit drowns in false
 * positives: class names, hrefs, JSON-LD, the inlined stylesheet, and the
 * data URI favicon all contain characters the rules care about.
 */
function visibleText(html) {
  return html
    // `<head\b` and not `<head`: the loose version also matches `<header`,
    // and on a single page that is harmless because the real </head> comes
    // first. Concatenate several pages - which verify-ssg.mjs does - and page
    // one's <header> pairs with page two's </head>, eating an entire page's
    // worth of text on every join. The sweep then passes while reading
    // nothing, which is the worst kind of green.
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    // The country list is exempt, and deliberately so. Those are proper names
    // taken from ISO 3166 by way of CLDR - Guinea-Bissau, Timor-Leste - and
    // "fixing" one by removing its hyphen would be renaming a country.
    .replace(/<select[\s\S]*?<\/select>/gi, ' ')
    .replace(/<option[\s\S]*?<\/option>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Headings only, for the Title Case rule. */
function headings(html) {
  return [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    level: Number(m[1]),
    text: m[2]
      .replace(/<[^>]*>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#39;|&rsquo;/g, "'")
      .replace(/\s+/g, ' ')
      .trim(),
  }))
}

// Words the brief bans outright.
const BANNED = [
  'delve',
  'unleash',
  'elevate',
  'transformative',
  'cutting edge',
  'cutting-edge',
  'game changer',
  'game-changer',
  'game changing',
  'seamless',
  'seamlessly',
  'in the realm of',
  'mastering',
  'masterful',
  'revolutionise',
  'revolutionize',
  'supercharge',
  'effortless',
  'unlock the',
]

// Words that are lower case in a Title Case heading because they are short
// function words. The brief asks for EVERY word capitalised, so this list is
// empty on purpose - it is here so the intent is written down rather than
// implied by an absence.
const ALLOWED_LOWER = new Set([])

const read = (rel) => readFileSync(path.join(OUT, rel), 'utf8')

function main() {
  console.log('--- no dashes in the copy ---')
  for (const rel of PAGES) {
    const html = read(rel)
    // Strip hrefs before looking, or every anchor and every URL in the markup
    // reads as a hyphenated word.
    const text = visibleText(html).replace(/https?:\/\/\S+/g, ' URL ').replace(/\S+\.(com|net|org)\S*/g, ' URL ')

    const emDash = text.match(/[—]/)
    const enDash = text.match(/[–]/)
    ok(`${rel}: no em dashes`, !emDash, emDash ? `"${text.slice(Math.max(0, emDash.index - 40), emDash.index + 40)}"` : '')
    ok(`${rel}: no en dashes`, !enDash, enDash ? `"${text.slice(Math.max(0, enDash.index - 40), enDash.index + 40)}"` : '')

    // A hyphen between two letters inside prose. URLs and the domain have
    // already been replaced above, which is what makes this check usable.
    //
    // The analytics measurement ID is exempt, and it is the only thing on the
    // site that gets an exemption. G-FN2NJZN79E is a product identifier issued
    // by Google, not a word, and rewriting it to dodge a house style would mean
    // publishing an ID that does not work. The rule this check exists for is
    // about sentences.
    const prose = text.replace(/G-FN2NJZN79E/g, ' MEASUREMENTID ')
    const hyphen = prose.match(/[A-Za-z]-[A-Za-z]/)
    ok(
      `${rel}: no hyphenated words in prose`,
      !hyphen,
      // Sliced from `prose`, not `text`: the measurement ID was replaced with a
      // differently sized token, so an index taken from one does not point at
      // the same place in the other and the detail line would quote the wrong
      // sentence.
      hyphen ? `"${prose.slice(Math.max(0, hyphen.index - 45), hyphen.index + 45)}"` : '',
    )
  }

  console.log('\n--- no banned words ---')
  for (const rel of PAGES) {
    const text = visibleText(read(rel)).toLowerCase()
    const hits = BANNED.filter((word) => text.includes(word))
    ok(`${rel}: none of the banned words appear`, hits.length === 0, hits.join(', '))
  }

  console.log('\n--- headings are Title Case ---')
  for (const rel of PAGES) {
    const bad = []
    for (const h of headings(read(rel))) {
      // Every word starts with a capital. Numbers, acronyms and anything
      // already capitalised pass; a leading numeral is skipped.
      const words = h.text.split(/\s+/).filter(Boolean)
      for (const word of words) {
        const bare = word.replace(/^[^A-Za-z0-9]+/, '').replace(/[^A-Za-z0-9']+$/, '')
        if (!bare) continue
        if (ALLOWED_LOWER.has(bare.toLowerCase())) continue
        if (bare.length === 1) continue // "a" and "I" are already capital
        if (/^[A-Z0-9]/.test(bare)) continue
        bad.push(`${h.text}  <- "${bare}"`)
        break
      }
    }
    ok(`${rel}: every heading word is capitalised`, bad.length === 0, bad.join('\n      '))
  }

  console.log('\n--- the writing rules the brief asks for ---')
  const home = visibleText(read('index.html'))
  // The house style is contractions rather than "do not" and "cannot". Both
  // read oddly in a conversational register, and their absence is a tell.
  //
  // Measured on the homepage's body copy, with the whole footer cut out first.
  //
  // Two deliberate exceptions live in the footer, and both would otherwise
  // read as misses. The risk warning is uncontracted because a warning that
  // sounds like marketing does not read as a warning, and the line under the
  // copyright is drafted in the same register as the legal pages. Everything
  // above the footer is a person talking to a person, and there the
  // contractions are the house style.
  //
  // Cut at the footer's blurb rather than at the copyright line: the risk note
  // sits between the two, so cutting at the copyright leaves it in and reports
  // it as a miss.
  //
  // The closing disclaimer is cut with it, and it sits just above the footer, so
  // the earlier of the two positions wins. That text was supplied verbatim by the
  // operator's brief and reads "Past performance does not guarantee future
  // results" - an uncontracted negation in a sentence that has to land as a
  // warning rather than as conversation. Contracting copy the operator wrote is
  // not something an audit should force, so the two disclaimers are both outside
  // this measurement and everything above them is inside it.
  const footerStart = home.indexOf('Bitzonex Cylora is an AI trading platform built for Australian residents')
  const disclaimerStart = home.indexOf('Trading crypto, forex, stocks and commodities involves significant risk')
  const cut = [footerStart, disclaimerStart].filter((i) => i > 0).sort((a, b) => a - b)[0] ?? -1
  const body = cut > 0 ? home.slice(0, cut) : home
  const stiff = (body.match(/\b(do not|does not|cannot|will not|can not|is not)\b/gi) || []).length
  ok(
    'the homepage body uses contractions where a person would',
    stiff <= 1,
    `${stiff} uncontracted negations above the footer: ${(body.match(/\b(?:do not|does not|cannot|will not|can not|is not)\b/gi) || []).join(', ')}`,
  )

  // You-focused. Counted across the whole site's visible text, excluding
  // "you" inside the legal pages where the drafting convention differs.
  const marketing = PAGES.filter((p) => !/terms|privacy|risk-disclosure/.test(p))
    .map((rel) => visibleText(read(rel)))
    .join(' ')
    .toLowerCase()
  const you = (marketing.match(/\byou\b|\byour\b|\byou're\b|\byou'll\b/g) || []).length
  const we = (marketing.match(/\bwe\b|\bour\b|\bus\b|\bwe'll\b|\bwe're\b/g) || []).length
  const ratio = you / (you + we)
  ok(
    `the copy is you focused (${(ratio * 100).toFixed(0)}% you, ${you} vs ${we})`,
    ratio >= 0.6,
    'the brief asks for roughly 80% you against 20% we',
  )

  console.log('\n--- drawn figures, and the label that came off ---')
  // This check has been written four ways now, and the history is the point.
  //
  //  1. "every drawn chart carries an illustration label"
  //  2. "the homepage carries no drawn charts"      (Tallyholden removed them)
  //  3. "every drawn figure is marked and labelled" (the panel came back)
  //  4. this version, which is site specific
  //
  // The ticker and engine panel quote prices. On the sibling template the
  // operator asked for the line saying those figures were samples to be
  // removed, on 2026-10-12, and that decision is recorded in that project
  // rather than argued with.
  //
  // THIS SITE SHIPS WITH THE LABEL. The standing brief is that generated
  // figures are labelled wherever a reader could take them for live ones, and
  // a moving price on a trading page is exactly that. So the assertion here is
  // the opposite of the sibling's: the label has to be present, and it has to
  // sit next to the figures rather than somewhere else on the page. See the
  // note above MARKETS in src/data/home.js.
  const raw = read('index.html')

  // A drawn figure is an svg whose viewBox is at least 40 units across.
  // The threshold is measured rather than guessed: the interface icons render
  // on a 24 unit grid and the market sparklines are 68 by 22, so 40 separates
  // them with room on both sides. A three digit threshold was here first and
  // silently found nothing, because the only drawn figures on this site are
  // the sparklines.
  //
  // An svg may also declare itself an icon or a logo with data-icon, which is
  // what the Mastercard mark does - it is 40 units across and is not a chart.
  // That is an escape hatch, and it is a deliberate one: using it means
  // writing an attribute that says "this is not data" in the markup, where a
  // reviewer will see it, rather than quietly widening the threshold until
  // the check stops looking at the thing that was wrong.
  const drawn = [...raw.matchAll(/<svg[^>]*viewBox="0 0 ([\d.]+) [^"]*"[^>]*>/g)]
    .filter((m) => Number(m[1]) >= 40)
    .map((m) => m[0])
    .filter((tag) => !tag.includes('data-icon'))
  const unmarked = drawn.filter((tag) => !tag.includes('data-drawn'))
  // The floor of zero is deliberate. There are no drawn figures on the homepage
  // any more - the scan panel and its sparklines went with the market rail on
  // 2026-10-14 - so requiring at least one would fail a page that is correct.
  // What is still required is that any drawn figure which DOES appear has to
  // declare itself to this audit, which is the part that stops a chart being
  // added without anybody noticing.
  ok(
    `every drawn figure is identifiable to this audit (${drawn.length} drawn)`,
    unmarked.length === 0,
    `${unmarked.length} unmarked: ${unmarked.slice(0, 2).join(' ')}`,
  )

  // THE SITE QUOTES NO PRICES ANY MORE, so there is no label to require - and
  // that is asserted rather than assumed.
  //
  // This check has been four different things. It required a label on every
  // drawn chart; then on the scan panel and the moving strip, which each needed
  // their own because one line could not sit above both; and now the operator
  // removed the market rail on 2026-10-14, so the homepage shows no figures at
  // all. What matters is the rule behind all four versions: a price on this site
  // is either labelled as a sample or it is not there.
  //
  // So the assertion is the exclusion rather than the label. If a market figure
  // is ever put back on the homepage, this fails and whoever did it reads why.
  // The minimum deposit is not a market price and is not what this is about. It
  // is a figure the operator supplied, it is not generated, and nothing about it
  // can be mistaken for a live quote - so it is excluded by value rather than the
  // check being loosened to \"any currency is fine\".
  const prices = (home.match(/(?:AU\$|A\$|\$)\s?\d[\d,.]*/g) || []).filter(
    (value) => !/^AU\$250$/.test(value.replace(/\s/g, '').replace(/[.,]+$/, '')),
  )
  ok(
    `the homepage quotes no market prices at all (${prices.length} found)`,
    prices.length === 0,
    `a price reappeared without its sample label: ${prices.slice(0, 4).join(', ')}`,
  )

  // Scoped to the stylesheet rather than the whole document. An <img alt> that
  // describes a photograph of a chart is not a drawn chart, and testing the
  // whole document made the alt text read as a violation.
  const stylesheet = (read('index.html').match(/<style[\s\S]*?<\/style>/g) || []).join(' ')
  ok(
    'no leftover chart styling in the stylesheet',
    !/\.chart\b|\.candles\b/.test(stylesheet),
    'a chart class survived in src/index.css',
  )

  // The other half of the same rule, and the half that matters now that the
  // site uses photographs rather than drawn panels.
  //
  // Scoped to /images/, which is where the content photographs live. The flag
  // inside the phone field is served from /flags/ and carries alt="" on
  // purpose: it is decoration beside a trigger button that already announces
  // "Country dialling code", so giving it a label would make a screen reader
  // say the same thing twice. Requiring a non empty alt on every <img> would
  // force that one to regress.
  //
  // Matched against the raw markup, not against `home`, which visibleText has
  // already stripped of tags.
  const figures = [...read('index.html').matchAll(/<img\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => /src="\/images\//.test(tag))
  const undescribed = figures.filter((tag) => !/\balt="[^"]+"/.test(tag))
  ok(
    `every photograph on the homepage is described (${figures.length} photographs)`,
    figures.length > 0 && undescribed.length === 0,
    `${undescribed.length} without a non empty alt`,
  )

  console.log(`\n${failures === 0 ? 'ALL COPY CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  process.exit(failures ? 1 : 0)
}

main()
