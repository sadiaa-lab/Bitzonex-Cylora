// =========================================================
// Payment marks, at the foot of the registration form
// =========================================================
// Added at the operator's request on 2026-10-12.
//
// WORTH KNOWING BEFORE CHANGING THIS FILE. The row implies the site takes card
// payments. It does not: the form collects a name, an email address and a
// phone number, posts them to a relay, and nothing else happens. The form's own
// fine print a line above says "We never ask for card details or a password on
// this page", and the trust strip higher up the page says "No Card To
// Register". So a visitor reading this page top to bottom is told both that
// cards are accepted and that cards are never asked for.
//
// That contradiction was raised with the operator, who chose to keep the
// existing copy and add the marks anyway. It is recorded here rather than in
// the page, because the next person to read this file will be looking at the
// marks and wondering.
//
// The marks are drawn rather than imported. Three reasons, in order of how
// much they matter:
//   1. They are simplified representations, not the licensed brand assets.
//      Visa and American Express set out rules for their logos which a
//      marketing page cannot meet by copying an image off the web.
//   2. Nothing is fetched. An image CDN would be a third party request, and
//      section 4 of the privacy policy promises this site makes none.
//   3. It is about two kilobytes of markup instead of four image files.
//
// The Mastercard mark is geometry rather than type, so it is the one drawn as
// an actual shape. The other two are set as text in the brand's own colour and
// weight, which is the closest a stylesheet can honestly get.
// =========================================================

// `data-icon` marks this as a logo rather than a data figure. The copy audit
// holds every svg 40 units or wider to being marked data-drawn, so that a
// chart cannot slip in unnoticed; this says explicitly that this one is not a
// chart. The JSX comment has to live out here, incidentally - a /* */ between
// attributes is not valid JSX and fails the build.
function MastercardMark() {
  return (
    <svg
      className="pay__svg"
      viewBox="0 0 40 24"
      width="40"
      height="24"
      aria-hidden="true"
      focusable="false"
      data-icon="true"
    >
      <defs>
        {/* The overlap is circle B clipped to circle A, rather than a hand
            drawn lens. Two arcs meeting at guessed points look almost right
            and are the kind of almost that shows at 24px. */}
        <clipPath id="payMastercardOverlap">
          <circle cx="15" cy="12" r="10" />
        </clipPath>
      </defs>
      <circle cx="15" cy="12" r="10" fill="#EB001B" />
      <circle cx="25" cy="12" r="10" fill="#F79E1B" />
      <circle cx="25" cy="12" r="10" fill="#FF5F00" clipPath="url(#payMastercardOverlap)" />
    </svg>
  )
}

export default function PaymentMarks() {
  return (
    <div className="pay">
      <ul className="pay__row" aria-label="Payment marks">
        <li className="pay__brand pay__brand--visa">VISA</li>
        <li className="pay__brand pay__brand--mc">
          <MastercardMark />
        </li>
        <li className="pay__brand pay__brand--amex">AMEX</li>
        {/* PayPal and Google Pay were added at the operator's request on
            2026-10-14. Both are wordmarks rather than drawn marks: PayPal's
            double P is a piece of custom lettering, not geometry, and drawing
            it by hand produces something that is nearly PayPal and therefore
            worse than plain type. */}
        <li className="pay__brand pay__brand--paypal">PayPal</li>
        <li className="pay__brand pay__brand--gpay">
          <span className="pay__gpay-g">G</span> Pay
        </li>
      </ul>
    </div>
  )
}
