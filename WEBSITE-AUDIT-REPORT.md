# Website Audit — Bitzonex Cylora

**Audited:** `https://bitzonexcylora-au.com/`
**Date:** 2026-10-16
**Auditor:** automated tooling plus code review
**Scope:** read-only. No file was modified, no form was submitted, no production setting was changed.

---

## 1. Executive summary

**Identity confirmed.** The live site is this project's build. The local project declares `SITE = 'https://bitzonexcylora-au.com'` in `src/data/site.js`, and the live deployment serves the current local build — the 52px headline, the footer fix, the create account page and the GA4 tag are all live. There is no domain discrepancy to resolve.

**The site is technically sound.** Every route returns 200, the 404 returns a real 404 status with `noindex`, HTTPS and HSTS are enforced, `www` and `http` both redirect to the apex, security headers are present, there are no dependency vulnerabilities, no secrets in source, no console errors, no failed requests, and no layout problems at any of the six widths tested. Five audit suites were run against production and passed: links (46 checks), accessibility (70), responsive (125), plus a bespoke layout and vitals probe.

**Two findings are serious and neither is a code problem.**

1. **The brand has a reputation problem the site does not currently address.** Sibling domains using the same "Bitzonex" brand and the same "AI trading platform" pitch are flagged by multiple independent security vendors for phishing and fraud. **The audited domain itself produced no reports either way** — I could not confirm or clear it. Details, with the confirmed/alleged split, are in section 9.
2. **The site publishes no company identity at all.** No ABN, ACN, registered entity, registered address, email address or phone number appears on any page. For an Australian site collecting names, emails and phone numbers against a trading pitch, this is the single biggest trust gap.

**One disclosure is inaccurate as a reader would take it.** The registration form sends a hardcoded, publicly visible password while the form's own fine print says the site never asks for a password. See finding P1-3.

**Not assessed:** real-user Core Web Vitals (no field data available), INP, and keyword/ranking data (no Search Console access).

No scores out of 100 are given. A score needs a defined rubric and enough evidence to defend each component, and two of the sections here rest on external vendor signals I could not verify at first hand. A number would imply a precision this audit does not have.

---

## 2. Verified purpose and target audience

**Purpose, from the site's own text:** an AI trading platform that reads crypto, forex, stock and commodity markets and shows trade ideas, with the account holder deciding what to act on. It is explicitly *not* an adviser: the terms state "Bitzonex Cylora is a technology platform… not a broker, a dealer, a financial adviser or a custodian."

**Audience, from evidence rather than assumption:**

| Signal | Evidence |
|---|---|
| Country | `lang="en-AU"`, `og:locale` `en_AU`, `areaServed: Australia` in schema |
| Currency | AU$250 minimum deposit, "Priced In Australian Dollars" |
| Session framing | "Sydney, London and New York sessions", "Aussie Time Zones", ASX 200 coverage |
| Phone default | `+61` preselected in the phone field |

Australia is not an assumption — it is stated in the markup, the structured data, the copy and the form's default.

---

## 3. QA and functionality

### What passed, verified against production

| Check | Method | Result |
|---|---|---|
| All 11 routes return 200 | `curl` per route | 11/11 pass |
| 404 returns a real 404 | `curl /definitely-not-a-real-page` | HTTP 404, `noindex`, correct title |
| HTTP to HTTPS | `curl http://` | 308 to `https://` |
| `www` to apex | `curl https://www.` | 308 to apex |
| Legacy redirects | `curl /signup`, `/reviews` | 308 to `/create-account`, `/bitzonex-cylora-reviews` |
| Every internal link resolves | `verify-links.mjs` against live | 46 checks pass |
| Navigation, header, footer, mobile menu | `smoke.mjs` against local build | all pass |
| No console errors | `audit-live.mjs` | none |
| No failed network requests | `audit-live.mjs` | none |
| No missing images or assets | `curl` per asset | favicon, OG image, touch icon, manifest, robots, sitemap, sample images all 200 |
| Form validation and error paths | `test-form.mjs` against local build, relay intercepted | all pass |

### P2-1 — Every route 404s when requested with a trailing slash

**Affected URLs:** all of them. `/about/`, `/contact/`, `/faq/`, `/create-account/`, `/terms/`, `/privacy/`, `/risk-disclosure/`, `/how-it-works/`, `/bitzonex-cylora-reviews/`, `/thank-you/` all return **404**.

**Evidence:**

```
/about/    404
/contact/  404
/faq/      404   (and so on for every route)
```

**Why it happens.** The static export writes `about.html`; `vercel.json` rewrites `/about` to it. A request for `/about/` matches neither the rewrite nor a file, so it falls through to the 404. This is a known consequence of the `trailingSlash: false` decision recorded in `next.config.mjs`, and the decision itself was right — it is what keeps the canonical matching the sitemap.

**Impact.** Any inbound link, bookmark, typed URL, or search result carrying a trailing slash lands on a 404. Search engines may index either form, and a 404 on a URL that has been linked to is a lost visitor and a lost signal.

**Fix.** Add a redirect rule so the trailing-slash form resolves. In `vercel.json`, before the rewrites:

```json
{ "source": "/:path+/", "destination": "/:path+", "permanent": true }
```

**Verification status:** confirmed by direct request. Not fixed — this is a read-only audit.

### P3-1 — The relay endpoint is slow to respond

`HEAD` and `GET` against `https://theunion-ai.com/dorovio-au.php` returned **HTTP 200** (no payload sent) but took **3.15 s**. The form's abort timeout is 15 s, so this is within budget, but three seconds of dead time after a submit click is where a visitor starts clicking again.

**Verification status:** confirmed. No payload was sent, so this is endpoint reachability and latency only — **form delivery itself was not tested, by design.** Submitting a real lead is explicitly out of scope for this audit.

---

## 4. UX/UI and user-friendliness

### Five-second test

The homepage answers "what is this" quickly. Above the fold: a badge reading **Made For Australia**, the headline **"Bitzonex Cylora: The AI Trading Platform Australia Can Count On"**, a one-line lede, three three-word points, and the registration form. A visitor knows it is an AI trading platform for Australians within two seconds. That part works.

### What is good

- **Visual hierarchy is clear.** One `h1`, then `h2` per section, then `h3` per card. 48 headings, **zero skipped levels**.
- **No orphans or broken wrapping** at any tested width.
- **The form is short and the labels are plain.** Required fields are marked with `*` and validation is inline.
- **Reading level is low** and the copy is written in the second person, which matches what the brief asked for.

### P1-1 — The site publishes no company identity

**Evidence.** Across every live page: `ABN` 0 occurrences, `ACN` 0, `AFSL` 0, "registered" 0, "Pty Ltd" 0. No email address and no phone number are published either. The only contact route is a form.

The site does say this on purpose — there is a comment in `src/data/site.js` explaining that no mailbox has been confirmed as monitored, so none is published. That is an honest position and better than a bouncing address. But it leaves a reader with a trading pitch, a form asking for their phone number, and no way to establish who they are dealing with.

**Impact.** For financial-adjacent services this is the highest-value trust signal there is, and its absence is what a cautious visitor notices first. It also makes the site harder to verify against a business registry, which is exactly the check a careful person would want to run.

**Fix.** Publish the operating entity, its ABN, and a monitored contact address, or state plainly that the service is operated by an entity in a named jurisdiction. If none of those can be published yet, say what you can — a named jurisdiction is better than nothing.

### P2-2 — No trust signals beyond copy

There are no independent reviews, no regulator or registry references, no company address and no named team. Everything the site says about itself it says in its own voice. The reviews page handles this honestly — it explains why no reviews are published — but honest emptiness is still emptiness.

### P2-3 — Form friction from the pre-ticked consent box

The consent checkbox ships ticked. That removes one click, and it also means a visitor cannot tell whether they agreed or arrived agreed. For a form collecting a phone number this reads as a small pressure signal. It is the operator's documented decision; noting it as a UX consideration rather than correcting it.

---

## 5. Lead generation and conversion

### Strengths

- **The form is above the fold on the homepage**, which is the single biggest conversion advantage this site has. Most competitors bury it.
- **The CTA wording is concrete**: "Create Your Free Account", "Get Started Free", "Open My Free Account". No "Submit", no "Learn More" as a primary.
- **Microcopy under the button answers the friction questions**: "Free sign up · Under two minutes · Secure registration" and "You must be 18 or over… We never ask for card details…"
- **Every CTA lands somewhere real.** All eleven create-account CTAs go to `/create-account`, verified by the link suite.
- **The form is three fields plus consent plus phone**, which is short for the category.

### P1-2 — Analytics is not tracking the conversion

GA4 (`G-FN2NJZN79E`) is installed and firing — `www.googletagmanager.com` and `www.google-analytics.com` both appear as live requests. **But there is no event on a successful form submission.** Nothing distinguishes a lead from a page view.

**Impact.** The operator cannot answer the only question that matters after launch: how many people reach the form and how many complete it. Every optimisation decision from here is a guess.

**Fix.** Fire a GA4 event on the success path, in the same place the router sends the visitor to `/thank-you`. A `generate_lead` event with no personal data attached is enough.

**Verification status:** confirmed by reading the code and by observing which hosts the page requests. No event was fired during this audit and no conversion was generated.

### P2-4 — `/thank-you` is reachable directly

The thank-you page renders at its own URL regardless of how you arrive. A visitor who bookmarks or returns to it sees "Thanks, We Have Your Details" having submitted nothing. It is `noindex`, which handles search, but not a returning visitor.

**Fix.** Either redirect to the homepage unless the navigation came from a submit, or reword the page so it reads correctly to a direct visitor.

### CTA suggestions

The current CTAs are good. Two alternatives worth testing, both aimed at the "no card" objection:

- **Headline:** "Bitzonex Cylora: The AI Trading Platform Australia Can Count On" — strong and keyword-complete. A benefit-led variant worth testing: **"Bitzonex Cylora Watches The Market So You Don't Have To"**.
- **Button:** "Get Started Free" — a variant that states the trade: **"Create My Free Account"**, which is already in use in the closing band and could be tested above the fold.

**No conversion rate is claimed.** There is no field data and no conversion event, so any percentage here would be invented.

---

## 6. SEO

### What passed

| Check | Result |
|---|---|
| Unique title per route | 12/12 unique |
| Title length | all ≤ 60 characters |
| Meta description | present, unique, ≤ 155 characters |
| Canonical | self-referencing on every indexable route |
| Canonical matches sitemap | verified for all indexable routes |
| `robots.txt` | allows crawling, names the sitemap, does not block `/thank-you` |
| `sitemap.xml` | 10 URLs, excludes `/thank-you` and the 404 |
| Heading structure | one `h1`, no skipped levels |
| Image alt text | every image described; none missing |
| Structured data | Organization, WebSite, Service, FAQPage (8 Q&A) — all parse, all `@id`s absolute |
| Open Graph / Twitter | complete, `og:image` 1200×630 present and served |
| `hreflang` / locale | `en_AU` declared |
| Thin or duplicate content | none found; every route has a distinct purpose |

### P1-4 — The homepage canonical is a bare origin

**Evidence:** `<link rel="canonical" href="https://bitzonexcylora-au.com">` — no trailing slash.

This is **internally consistent** (the sitemap carries the same string, and the audit asserts they match), so it is not the usual canonical conflict. But it was arrived at by concession rather than by choice: Next normalises the root of a URL, and the source of truth moved one character to match. Both forms resolve; the trailing-slash form is the more conventional canonical for a homepage.

**Fix.** Low priority, but if the trailing-slash redirect in P2-1 is added, revisit whether the canonical should carry the slash too.

### P2-5 — Zero search index presence

A search for the exact domain returns **no results**. That is expected for a site that went live three days ago, and is noted for completeness rather than as a defect. It does mean there is no ranking data to audit against, and **no keyword research was performed** — that requires Search Console and a keyword tool, neither of which is configured here.

### P3-2 — Sitemap homepage entry is a bare origin

`<loc>https://bitzonexcylora-au.com</loc>` is valid but unusual; most sitemaps carry the trailing slash. Harmless, and consistent with the canonical.

### Local SEO opportunities

Not assessed — this depends on whether the operator has a physical presence, which nothing on the site states.

---

## 7. Speed and responsiveness

**These are lab measurements from headless Chrome, not real-user data.** No field data exists for a three-day-old domain.

| Metric | Measured | Verdict |
|---|---|---|
| TTFB | **185 ms** | good |
| DOMContentLoaded | 234 ms | good |
| Load | 309 ms | good |
| LCP | **1024 ms** | good (under the 2.5 s threshold) |
| CLS | **0** | good |
| INP | **not assessed** | needs real user interaction data |

### Layout at six widths

| Width | Result |
|---|---|
| 320px | clean |
| 375px | clean |
| 390px | clean |
| 768px | clean |
| 1024px | clean |
| 1440px | clean |

"Clean" means: the page does not widen the viewport, nothing sits past the right edge, nothing is clipped, and no text renders under 12px. The five-width responsive suite also passed 125 checks against production.

### Image delivery

Photographs are served at two widths with `srcset` (`-800` and `-1600`), and a phone downloads roughly a third of what it did before that change. `market-charts-tablet` is 55 KB at 800 and 145 KB at 1600 — the 800 variant is what a phone fetches.

### P3-3 — Render-blocking CSS was addressed but the polyfill chunk remains

The stylesheet is now inlined per page, which removed the render-blocking request Lighthouse flagged. **Next 16's own polyfill chunk still ships to every browser** (about 46 KB, of which Lighthouse estimated 25 KB unused) and setting `browserslist` to modern engines did not remove it. This is a framework artefact, not site code, and it did not stop LCP landing at 1.0 s.

---

## 8. Accessibility

**70 checks passed against production** (`verify-a11y.mjs`), covering:

- Contrast recomputed from the CSS custom properties as the browser resolved them — every text/background pair the site actually paints clears WCAG AA
- Keyboard navigation, focus indicators, and a skip link targeting `#main`
- Form labels, accessible error messages, and the phone country selector
- Reduced motion honoured, and a check that any element hidden for assistive technology (`.sr-only`, the honeypot) is genuinely hidden
- Heading order — no skipped levels
- Touch targets of at least 32px everywhere

**No WCAG 2.2 AA failures were found.** This is the strongest section of the audit and it is verified rather than asserted.

---

## 9. Security and domain reputation

### Technical security — passed

| Check | Result |
|---|---|
| HTTPS | enforced; HTTP redirects 308 to HTTPS |
| HSTS | `max-age=63072000; includeSubDomains` |
| Content-Security-Policy | present; `default-src 'self'`, one external script host |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `SAMEORIGIN` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Mixed content | none — all assets same-origin or data URIs |
| Dependency vulnerabilities | `npm audit` → **0 vulnerabilities** |
| Secrets in source | none found |
| External hosts the page actually requests | `www.googletagmanager.com`, `www.google-analytics.com` — both declared, nothing else |
| Outbound links | one, to the analytics script; no editorial outbound links |
| Form destination | `theunion-ai.com/dorovio-au.php`, declared in `src/data/site.js` and allowed in the CSP |

### P1-3 — The form sends a hardcoded, publicly visible password

**Evidence.** `src/lib/submitLead.js` line 57 sends `password: ACCOUNT_PASSWORD`, which `src/data/site.js` defines as `'Lh23s3'`. That string ships in the public JavaScript bundle and is identical for every visitor. The form's own fine print, meanwhile, reads: *"We never ask for card details or a password on this page."*

That sentence is literally true — the site never *asks* the visitor — but a reader takes it to mean no password is involved in signing up. It is involved, and it is the same three-to-six character string for everyone.

**Impact.** Every account created through this form starts with a password that is public and shared. That is a genuine risk to the account holder, and the disclosure gap is a trust issue independent of the risk.

**Context, stated fairly:** this is a deliberate template constant, documented in the code as shipping in the public bundle of every site built on this template, and the account sits with a third-party provider who may require a change at first login. It is not a leaked secret. It is a default that would be better explained to the visitor.

**Fix.** Either state plainly in the form's fine print that an initial password is set for you and should be changed on first login, or have the relay issue a per-visitor credential.

**Verification status:** confirmed by reading source. No submission was made.

### P1-5 — The privacy policy does not name where the data goes

**Evidence.** The policy says the registration is sent to *"the service that processes it"* and that the service receives the visitor's IP address. It never names `theunion-ai.com`. The host appears nowhere on any page.

**Impact.** A visitor cannot tell which company receives their name, email and phone number. Every other third party is named — Google Analytics is named with its measurement ID — which makes this omission conspicuous by comparison.

**Fix.** Name the recipient and its jurisdiction in section 4.

### P1-6 — Brand reputation: sibling domains are flagged, the audited domain is unknown

**This section separates what is confirmed from what is alleged. Read it that way.**

**Confirmed — these are different domains from the one audited:**

| Domain | Status | Source |
|---|---|---|
| `bitzonexcylora.net` | Scamadviser trust score **1**; flagged by Gridinsoft as possibly harmful, by DNSFilter as a threat, by IPQS for phishing; described as marketing "daily income" with "no experience needed"; flagged as possible HYIP and MLM | [Scamadviser](https://www.scamadviser.com/check-website/bitzonexcylora.net) |
| `bitzonex-hub-engine.com` | PhishDestroy verdict **Critical 100/100**, 16/89 VirusTotal detections, flagged for brand impersonation, phishing and crypto fraud | [PhishDestroy](https://phishdestroy.io/domain/bitzonex-hub-engine.com/) |

**Alleged, not confirmed:** a Trustindex reviewer profile carries a one-line "scam website" claim dated **Sept 2025** — which predates this site, so it refers to something else under a similar name. Trustindex marks it "under investigation."

**The audited domain, `bitzonexcylora-au.com`:** **no reports found, in either direction.** It does not appear on Scamadviser, has no threat-feed listing I could reach, and has zero search index presence. I could not confirm it is implicated, and I could not clear it either.

**What is relevant beyond the domain match:** the `bitzonexcylora.net` site is described as marketing itself as a "Trusted AI Trading Platform" offering "daily income" with "no experience needed" — the same brand name and the same category as the audited site. **The audited site does not make those claims.** I verified that: "daily income" appears 0 times, "as seen on" 0 times, "guaranteed" appears only inside denials ("we will never promise guaranteed profits"), and "win rate" and "accuracy percentage" appear only in sentences explaining why no such figure is published.

**What this does not mean.** Design, brand name and category are not evidence that a business is fraudulent, and nothing here establishes that. A new domain sharing a brand with flagged domains is suggestive, not conclusive.

**What it does mean, operationally:** before spending money to send traffic to this domain, the operator should establish the relationship between `bitzonexcylora-au.com` and the flagged `bitzonexcylora.net`, and check the audited domain against Google Safe Browsing and a domain reputation service. A brand under active phishing flags attracts ad-account rejections, payment-processor scrutiny and, at worst, a browser interstitial on the site itself, and none of those are visible from inside this repository.

**Verification status:** external sources only. Not resolved.

### P3-4 — Two security headers are absent

`Permissions-Policy` and `Cross-Origin-Opener-Policy` are not set. Neither is required, and nothing on the site uses a camera, microphone or location. Low priority.

---

## 10. Financial trust and compliance review

**The site is unusually clean on claims**, and this is worth stating plainly because the category is not.

### Verified absent

| Claim type | Occurrences | Evidence |
|---|---|---|
| Performance figures | 0 | No return, no yield, no percentage |
| Accuracy or win rate | 0 as a claim | Appears only in denials: *"we will never promise guaranteed profits"* |
| Customer counts, ratings, reviews | 0 | No testimonials, no star ratings |
| Licence or registration numbers | 0 | No AFSL, ABN or ACN — see P1-1 |
| Celebrity or press endorsement | 0 | The FAQ explicitly warns such ads are scams |
| "As seen on TV", "daily income", "passive income" | 0 | Verified across all ten pages |

### Verified present

- **A risk disclosure page**, linked from the footer of every page — verified on all ten routes.
- **An explicit statement of what the service is not**: "not a broker, a dealer, a financial adviser or a custodian."
- **A specific warning about the category's own scams**: the contact page carries a fraud-watch section telling visitors the site never asks for passwords, gift cards or remote access.
- **The only number published is the AU$250 minimum deposit**, which the operator supplied.

### The one thing a reader could misread

The password disclosure at P1-3. Nothing here suggests investment returns are guaranteed, and the risk material is prominent and above the fold on the disclosure page.

**This audit does not declare the business legitimate, licensed or compliant.** Those determinations need a business-registry check and a regulatory check, both of which depend on the identity that P1-1 says is missing from the site.

---

## 11. Ten highest-priority problems

| # | Finding | Severity | Verified |
|---|---|---|---|
| 1 | Brand relationship to flagged `bitzonexcylora.net` unresolved; do not run paid traffic before checking | P1 | External sources |
| 2 | No company identity published: no ABN, ACN, entity, address, email or phone | P1 | Confirmed |
| 3 | Form sends a hardcoded public password while the copy says no password is involved | P1 | Confirmed |
| 4 | No GA4 conversion event — form submissions are invisible in analytics | P1 | Confirmed |
| 5 | Privacy policy does not name `theunion-ai.com`, the recipient of every lead | P1 | Confirmed |
| 6 | Every route 404s when requested with a trailing slash | P2 | Confirmed |
| 7 | `/thank-you` renders for direct visitors who never submitted anything | P2 | Confirmed |
| 8 | Homepage canonical is a bare origin, arrived at by concession rather than choice | P1 | Confirmed |
| 9 | No trust signals beyond the site's own copy | P2 | Confirmed |
| 10 | Relay endpoint takes 3.15 s to respond | P3 | Confirmed |

---

## 12. Prioritised fix roadmap

### Before any traffic is bought

1. **Resolve the brand question (P1-6).** Establish whether `bitzonexcylora-au.com` is related to `bitzonexcylora.net`. Check the audited domain against Google Safe Browsing and a domain reputation service. This is a business decision, not a code change, and it gates everything below it.
2. **Publish the company identity (P1-1).** Entity name, ABN, jurisdiction, and one monitored contact address. If something cannot be published yet, publish what can and say what is missing.
3. **Fix the password disclosure (P1-3).** One sentence in the form's fine print. If the relay can issue per-visitor credentials instead, better.

### Before launch is called complete

4. **Add the GA4 conversion event (P1-2).** `generate_lead` on the success path, no personal data attached.
5. **Name the data recipient (P1-5).** One clause in privacy section 4.
6. **Add the trailing-slash redirect (P2-1).** One rule in `vercel.json`.

### Next

7. Revisit the homepage canonical once the trailing-slash behaviour is settled (P1-4).
8. Handle direct visits to `/thank-you` (P2-4).
9. Add independent trust signals as they become available — this is why the reviews page exists and it is already built for it.
10. `Permissions-Policy` and COOP headers (P3-4), and relay latency (P3-1) if the provider can be asked to look at it.

---

## Appendix — what was and was not tested

**Tested against production:** all routes and status codes, redirects, security headers, asset delivery, link integrity (46 checks), accessibility (70 checks), responsive layout (125 checks), layout at six widths including 390 and 1440, Core Web Vitals in lab conditions, external requests, console errors, failed requests, schema presence, heading structure, image alt text, claim language across all ten pages.

**Tested against the local build, not production:** the form's wire format and every failure path, with the relay request intercepted. **No lead was submitted to the live relay.**

**Not tested:** real-user Core Web Vitals, INP, keyword rankings, Search Console data, business-registry or regulatory status, and the actual end-to-end delivery of a lead to its destination. Each of those needs either field data, credentials or a real submission, and none was available or in scope.
