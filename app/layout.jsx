import Script from 'next/script'
import '../src/index.css'
import { BRAND, DOMAIN } from '../src/data/site.js'
import { SITE } from '../src/data/seo.js'
import Header from '../src/components/Header.jsx'
import Footer from '../src/components/Footer.jsx'
import Shell from '../src/components/Shell.jsx'
import { LegalProvider } from '../src/components/LegalModal.jsx'

// =========================================================
// The document shell
// =========================================================
// This was index.html plus App.jsx under Vite. It is both of them here.
//
// WHAT MOVED OUT OF index.html AND WHERE IT WENT:
//
//   * the title, description, keywords, robots, canonical, Open Graph and
//     Twitter tags - all now built per route by src/lib/metadata.js from the
//     same src/data/seo.js the Vite build read. Nothing about their content
//     changed; what changed is that there is one writer instead of two.
//
//   * the favicon data URI, the manifest link, theme-color and the inline `js`
//     class script - all still here, byte for byte, in the head.
//
//   * the <div id="root"> that React mounted into - Next renders the body
//     itself, so it is gone along with src/main.jsx.
//
// WHAT STAYED EXACTLY AS IT WAS: the skip link, the header, the main landmark
// with id="main", and the footer. The old Layout wrapper is these four plus the
// two providers, and they are the same four and the same two here.
//
// The `js` class script is inline and blocking on purpose. It runs before the
// body paints, which is the only way `.reveal` can hide content without
// risking a flash of already-visible content on a slow connection. If it never
// runs, the class is never added and everything is visible, which is the
// failure mode the whole reveal mechanism is built around.
// =========================================================

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: `${BRAND} | AI Trading Platform Australia`,
    template: `%s`,
  },
  applicationName: BRAND,
  authors: [{ name: BRAND }],
  creator: BRAND,
  publisher: BRAND,
  formatDetection: { telephone: false, address: false, email: false },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d5a77',
}

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning IS LOAD BEARING, and the inline script below is
    // the reason. That script adds the `js` class to this element before
    // hydration; React then compares the attributes it rendered on the server
    // against the ones it finds in the browser, sees a class it did not put
    // there, and reports a hydration mismatch.
    //
    // The class has to be there before first paint, so the warning is suppressed
    // for this element rather than the script being moved into an effect - an
    // effect runs after paint, which is exactly long enough for every .reveal
    // element on the page to flash visible and then hide.
    //
    // It suppresses attributes on <html> only. A real mismatch anywhere inside
    // the page still reports, which is the part that matters.
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        {/* Favicon, as a data URI so it costs no request. The geometry matches
            public/favicon.svg and the LogoMark in src/components/Logo.jsx: a
            ring with a gap and the accent dot sitting in it. `#` is written as
            %23 inside a data URI. */}
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%231b7291'/><stop offset='0.55' stop-color='%230d5a77'/><stop offset='1' stop-color='%23052c3c'/></linearGradient></defs><rect width='32' height='32' rx='9' fill='url(%23g)'/><circle cx='16' cy='16' r='8' fill='none' stroke='white' stroke-width='2.8' stroke-linecap='round' stroke-dasharray='41.9 8.4' transform='rotate(-108 16 16)'/><circle cx='24.7' cy='9.2' r='2.1' fill='%23fdba74'/></svg>"
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Marks the document as scripted, so the .reveal fade in only hides
            content when a script is actually going to reveal it. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />

        {/* ============================================================
            THIRD PARTY TAGS: GOOGLE ANALYTICS, AND NOTHING ELSE.

            Google Analytics 4 is the only one. Adding a second is three edits
            in one commit, not one, and the first is the trap:
              1. the tag goes here, in the root layout, so every prerendered
                 page gets it - under Vite the rule was the same but the
                 marker was an HTML comment in index.html;
              2. vercel.json's Content-Security-Policy has to allow the host in
                 script-src AND connect-src, or the tag is blocked in
                 production while every local check still passes;
              3. section 4 of the privacy policy has to be rewritten in the
                 same commit, because a policy promising no tracking becomes a
                 false statement the moment a tag lands.
            All three were done together on 2026-10-15 and
            .arttmp/verify-ssg.mjs asserts the three stay in step.

            The verification meta tag above it is Google Search Console's. It
            is not a script and makes no request.
            ============================================================ */}

        <meta
          name="google-site-verification"
          content="Bavv7bjzg-wfF6OEZowIlFvq9hItgAV1_y5Hl6QkIPw"
        />

        {/* next/script with afterInteractive rather than a bare <script async>:
            same tag and same effect, but it is injected after hydration so it
            cannot compete with the page's own bundle for bandwidth during the
            first paint. The render-blocking audit is the reason. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-FN2NJZN79E"
          strategy="afterInteractive"
        />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-FN2NJZN79E');`}
        </Script>
      </head>

      <body>
        <LegalProvider>
          <Shell />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </LegalProvider>
      </body>
    </html>
  )
}
