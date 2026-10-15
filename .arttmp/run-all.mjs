// Runs the whole audit suite and prints one summary.
//
//   node .arttmp/run-all.mjs
//
// Builds first, then starts a server that reproduces Vercel's behaviour (real
// route rewrites, a real 404 status for an unknown path), runs each suite
// against it, and tears the server down again.
//
// The order is deliberate. The static suites have no browser and no server in
// them, so they run first and fast: if the build is broken, it is better to
// hear it in two seconds than after four Chrome launches.
//
// live-probe.mjs is NOT run here. It is the one suite that sends a real
// request to the live relay, which is rate limited to three attempts per five
// minutes per IP, and burning that on an audit run would lock out a real
// visitor. It stays opt-in, behind its own --confirm flag.
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FIRST_PORT = Number(process.env.AUDIT_PORT || 4180)

let PORT = FIRST_PORT
let BASE = `http://localhost:${PORT}`

const results = []

function run(title, args) {
  process.stdout.write(`\n${'='.repeat(64)}\n${title}\n${'='.repeat(64)}\n`)
  const started = Date.now()
  const r = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' })
  results.push({ title, code: r.status ?? 1, ms: Date.now() - started })
  return r.status === 0
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Start the local server on a port that is both free AND serving this site.
 *
 * The second half is the important one. This machine usually has several
 * sessions running at once, each with its own copy of this harness, and a port
 * that a sibling project's server owns looks free to a naive bind check -
 * `listen` either succeeds on a different interface or the child dies quietly.
 * The audit then runs happily against somebody else's site and reports
 * nonsense: CSS custom properties resolving to null, selectors matching
 * nothing, tap targets that belong to another product.
 *
 * So each candidate is not just bound, it is asked what it is. Only a server
 * answering with this site's own title is used.
 */
// Ports Chrome will not connect to. It answers ERR_UNSAFE_PORT instead, which
// looks exactly like a dead site - the suites then fail against a blank page
// and the cause is invisible.
const CHROME_BLOCKED = new Set([10080, 6000, 6665, 6666, 6667, 6668, 6669, 6697])

async function startServer() {
  for (let port = FIRST_PORT; port < FIRST_PORT + 40; port++) {
    if (CHROME_BLOCKED.has(port)) {
      console.log(`skipping port ${port}: Chrome refuses it`)
      continue
    }
    const child = spawn(process.execPath, ['.arttmp/serve-out.mjs', String(port)], { cwd: ROOT, stdio: 'ignore' })
    let ok = false
    for (let i = 0; i < 25 && !ok; i++) {
      await wait(200)
      try {
        const res = await fetch(`http://localhost:${port}/`)
        const html = await res.text()
        // The brand anywhere inside the <title>, not at the start of it. This
        // read `<title>Bitzonex Cylora` until the homepage title was rewritten
        // to lead with the keyword, at which point the server was serving this
        // site correctly and this check said it was not - and the whole run
        // aborted with "no port is serving this site" while the site sat there
        // on port 4180. Anchoring on a title that the SEO suite is allowed to
        // change is a trap; anchoring on the brand is not.
        if (res.ok && /<title>[^<]*Bitzonex Cylora/.test(html)) ok = true
      } catch {
        /* not up yet, or not ours */
      }
    }
    if (ok) {
      PORT = port
      BASE = `http://localhost:${port}`
      console.log(`serving out/ on ${BASE}`)
      return child
    }
    child.kill()
  }
  throw new Error(`no port in ${FIRST_PORT}..${FIRST_PORT + 40} is serving this site`)
}

async function main() {
  // next build, rather than the hand rolled scripts/build.mjs the Vite version
  // ran. npx rather than a path because Next is a binary, and shell: true
  // because on Windows npx is a .cmd that spawnSync will not execute directly.
  const build = spawnSync('npx', ['next', 'build'], { cwd: ROOT, stdio: 'inherit', shell: true })
  if (build.status !== 0) {
    console.error('\nthe build failed, so there is nothing to audit')
    process.exit(1)
  }

  // Static suites: they read out/ off disk. No browser and no server, so
  // they run first and fast - if the build is broken it is better to hear it
  // in two seconds than after four Chrome launches.
  //
  // verify-links is NOT one of these, however much it looks like one. It
  // fetches each URL to check it resolves, so it needs the server below. Run
  // it here and it fails against a dead port in a third of a second, which
  // reads as a broken site rather than a broken suite.
  run('verify-ssg.mjs - prerendered output, head tags, structured data', ['.arttmp/verify-ssg.mjs'])
  run('verify-seo.mjs - titles, descriptions, canonicals, sitemap, robots', ['.arttmp/verify-seo.mjs'])
  run('verify-copy.mjs - the writing rules the brief sets', ['.arttmp/verify-copy.mjs'])

  // Everything from here on needs the served build.
  const server = await startServer()
  try {
    run('verify-site.mjs - every route, asset, sitemap and meta tag', ['.arttmp/verify-site.mjs', BASE])
    run('verify-links.mjs - every link and every scroll target', ['.arttmp/verify-links.mjs', BASE])
    run('verify-routes.mjs - each route cold, plus hydration and the 404', ['.arttmp/verify-routes.mjs', BASE])
    run('test-form.mjs - the wire format and every failure path', ['.arttmp/test-form.mjs', `${BASE}/`])
    run('verify-a11y.mjs - keyboard, roles and names', ['.arttmp/verify-a11y.mjs', BASE])
    run('verify-responsive.mjs - layout at every breakpoint', ['.arttmp/verify-responsive.mjs', BASE])
    run('smoke.mjs - the interactions a visitor actually performs', ['.arttmp/smoke.mjs', BASE])
  } finally {
    server.kill()
  }

  console.log(`\n${'='.repeat(64)}\nSUMMARY\n${'='.repeat(64)}`)
  for (const r of results) {
    const mark = r.code === 0 ? 'PASS' : 'FAIL'
    console.log(`${mark}  ${(r.ms / 1000).toFixed(1).padStart(6)}s  ${r.title}`)
  }
  const failed = results.filter((r) => r.code !== 0).length
  console.log(`\n${results.length - failed}/${results.length} suites passed`)
  process.exit(failed ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
