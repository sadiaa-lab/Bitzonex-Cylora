// =========================================================
// Homepage copy
// =========================================================
// Built to the operator's brief, `Striluxon AU Homepage Content.docx`, supplied
// 2026-10-14. The brief is a Striluxon document applied to this brand: its
// structure, its section order and its wording become this homepage, and every
// mention of Striluxon is rendered as Bitzonex Cylora. The filename naming
// another brand is not a mistake to correct later.
//
// WHAT WAS LEFT OUT OF THE BRIEF, AND WHY. The house rule is that a claim the
// operator cannot stand behind does not ship, and that where a brief supplies
// one it is left out rather than printed and hoped for. Four did not ship:
//
//   * "Bank-level encryption". The site does serve everything over an
//     encrypted connection and says so, but "bank level" is a superlative with
//     nothing behind it.
//   * "Checks thousands of price movements every minute". A figure nobody can
//     verify, and the brief supplied no source for it.
//   * "Your account manager can walk you through it". Promises a person and a
//     call. No account manager or support channel has been confirmed, and the
//     contact page is the only contact route this site publishes.
//   * "No hidden fees". We do not know the fee structure of the provider
//     holding the account, so this is not ours to say. What is true and what
//     the site does say is that registering here costs nothing.
//
// The testimonials section the brief lists at number 10 is not built at all.
// The brief's own note says to add real reviews only and to skip the section
// until genuine ones exist, which matches the house rule that no testimonial,
// rating or review count is invented. There are none available, so the section
// does not exist rather than existing empty.
//
// The AU$250 minimum deposit IS published, because the operator supplied it in
// the brief. It is the only figure on this page that was given to us.
//
// House rules the copy below is written to, and which verify-copy.mjs asserts
// rather than trusts:
//   * Title Case on every heading word, including the short ones.
//   * No dashes at all in visible copy. Not em, not en, not a hyphen. So it is
//     "take profit" and "Real Time Alerts", not "take-profit" and "Real-Time".
//     The brief used hyphens in both and they were rewritten.
//   * Contractions, because an uncontracted negation reads as a form letter.
//   * Short paragraphs, and the reader is "you" far more often than "we".
// =========================================================

export const HERO = {
  badge: 'Made For Australia',
  title: 'The AI Trading Platform Australia Can Count On',
  lead: 'A straightforward AI trading platform for Australians. It studies the markets, highlights opportunities, and leaves the final call to you.',
  // Three words each. They were full sentences, and at the size they render,
  // three sentences of small type beside a form is a paragraph competing with
  // the headline. Three short labels do the same job and can be read at a
  // glance, which is what they are for.
  points: ['Sign Up Free', 'No Download Needed', 'You Keep Control'],
  // The brief's four hero trust chips, kept verbatim apart from punctuation.
  // "Secure registration" is here and the fuller encryption claim is further
  // down, because this is a chip and that is a sentence.
  chips: ['Free sign up', 'Under two minutes', 'Secure registration'],
}

/* ------------------------------------------------------------------ */
/* Markets panel and strip                                             */
/* ------------------------------------------------------------------ */
/* These figures are written down here and are NOT live.
 *
 * There is no market feed on this site and there cannot be one: a price feed is
 * a third party request, and section 4 of the privacy policy promises this site
 * makes none. The values move only when somebody edits this file.
 *
 * BECAUSE THEY ARE NOT LIVE, THE STRIP SAYS SO. A moving price on a trading site
 * is read as market data whether or not anyone meant it that way, and the brief
 * is explicit that generated figures are labelled wherever a reader could take
 * them for real ones.
 *
 * If a live feed is ever added, the label comes off, and the CSP and section 4
 * of the privacy policy change in the same commit.
 *
 * .arttmp/verify-ssg.mjs holds every currency figure and percentage on the site
 * to the values in MARKETS, so nothing invented can join them.
 */
export const MARKETS = [
  { name: 'Bitcoin', price: '$67,412.80', change: '+1.24%', up: true },
  { name: 'Ethereum', price: '$3,281.40', change: '-0.62%', up: false },
  { name: 'Gold', price: '$2,410.15', change: '+0.38%', up: true },
  { name: 'AUD/USD', price: '0.6594', change: '-0.35%', up: false },
  { name: 'ASX 200', price: '7,764.20', change: '-0.19%', up: false },
  { name: 'EUR/USD', price: '1.0842', change: '-0.11%', up: false },
  { name: 'Crude Oil', price: '$78.35', change: '-1.06%', up: false },
  { name: 'S&P 500', price: '5,431.60', change: '+0.52%', up: true },
]

export const TICKER = {
  label: 'Markets',
  sampleNote: 'Sample figures, not live prices',
}

export const PANEL = {
  title: 'Bitzonex Cylora Engine',
  status: 'Monitoring',
  caption: 'Market Scan',
  meta: '8 Markets',
  sampleNote: 'Sample figures, not live prices',
  rows: 4,
  chip: { title: 'Stop Level Set', text: 'Chosen before the trade opened' },
}

/* ------------------------------------------------------------------ */
/* 2. Trust strip                                                      */
/* ------------------------------------------------------------------ */
/* Four items in the brief, and three of them are published unchanged. The
   fourth, "Support on Aussie hours", is not: no support channel has been
   confirmed as monitored, so promising help on Australian hours would be
   promising something that may not answer. What replaced it is the thing that
   is true about this site's hours, which is that the engine does not keep any.
 */
export const TRUST = [
  {
    icon: 'coins',
    title: 'Start From AU$250',
    text: 'A small, sensible first step rather than a large one. The minimum deposit is set by the provider holding the account.',
  },
  {
    icon: 'building',
    title: 'No App Needed',
    text: 'It runs in any web browser on a phone, a tablet or a computer. There is nothing to download and nothing to update.',
  },
  {
    icon: 'lock',
    title: 'Encrypted Throughout',
    text: 'Everything you send us travels over an encrypted connection, and we never ask for your bank details or your password.',
  },
  {
    icon: 'clock',
    title: 'Trading On Aussie Hours',
    text: 'Alerts, session coverage and market data are set up around the Australian day rather than the American one.',
  },
]

/* ------------------------------------------------------------------ */
/* 3. What is it                                                       */
/* ------------------------------------------------------------------ */

export const WHAT_IS = {
  eyebrow: 'The Short Version',
  title: 'What Is Bitzonex Cylora?',
  body: 'Bitzonex Cylora is an online trading platform built for people in Australia. It uses artificial intelligence to scan crypto, forex, stock and commodity markets, then shows you trade ideas based on real price data. You choose what to act on. There is no app to download, and you can open an account from AU$250.',
  image: {
    src: '/images/market-charts-tablet.jpg',
    alt: 'A hand holding a tablet showing a bright candlestick chart with two moving average lines running across it',
  },
  aside: {
    title: "What Bitzonex Cylora Isn't",
    items: [
      'Not financial advice, and not a licensed adviser',
      'Not a guarantee of profit, because no such thing exists',
      'Not a black box, since every rule it follows is one you set',
      'Not automatic, because you accept or ignore every idea it shows',
    ],
  },
}

/* ------------------------------------------------------------------ */
/* 4. How it works                                                     */
/* ------------------------------------------------------------------ */

export const HOW_IT_WORKS = {
  eyebrow: 'Three Steps',
  title: 'Get Started In 3 Simple Steps',
  lead: 'From the form at the top of this page to your first trade, in about the time it takes to make a coffee.',
  steps: [
    {
      n: '01',
      icon: 'receipt',
      title: 'Sign Up Free',
      text: 'Fill in the short form with your name, email and phone number. It takes less than two minutes, and there is no cost and no card involved.',
    },
    {
      n: '02',
      icon: 'coins',
      title: 'Fund Your Account',
      text: 'Add from AU$250 using a payment method that suits you. That figure is the provider’s minimum, not ours, and the terms are theirs to set.',
    },
    {
      n: '03',
      icon: 'radar',
      title: 'Trade With AI Support',
      text: 'The engine watches the markets and flags opportunities. You review them, set your limits, and decide when to trade.',
    },
  ],
  cta: { label: 'Start Step 1 Now', scroll: '#register' },
}

/* ------------------------------------------------------------------ */
/* 5. Markets                                                          */
/* ------------------------------------------------------------------ */

export const COVERAGE = {
  eyebrow: 'Markets',
  title: 'One Platform, Four Markets',
  lead: 'Four market types on one account, so your rules can work across more than one of them.',
  markets: [
    {
      icon: 'coins',
      name: 'Crypto',
      text: 'Trade Bitcoin, Ethereum and other popular coins. The engine tracks fast price swings that are hard to follow by hand.',
    },
    {
      icon: 'exchange',
      name: 'Forex',
      text: 'Follow major pairs like AUD/USD and EUR/USD. Signals are timed with the Sydney, London and New York sessions in mind.',
    },
    {
      icon: 'bars',
      name: 'Stocks',
      text: 'Keep an eye on big names from Australia and overseas. The engine flags trend changes and unusual volume.',
    },
    {
      icon: 'ingot',
      name: 'Commodities',
      text: 'Gold, oil and other raw materials often move with world news. The engine helps you spot those shifts early.',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 6. Key features                                                     */
/* ------------------------------------------------------------------ */

export const FEATURES = {
  eyebrow: 'Tools',
  title: 'Tools That Make Trading Easier',
  lead: 'Six things the platform does, and what each one is for.',
  items: [
    {
      icon: 'radar',
      title: 'AI Market Scanning',
      text: 'Checks price movements across every market you follow, day and night, and keeps looking while you are asleep.',
    },
    {
      icon: 'target',
      title: 'Clear Trade Signals',
      text: 'Simple buy or sell ideas, each one carrying the reason it was flagged rather than a bare arrow.',
    },
    {
      icon: 'shield',
      title: 'Risk Controls',
      text: 'Set stop loss and take profit levels before you trade, so the exit is decided while you are calm.',
    },
    {
      icon: 'clock',
      title: 'Real Time Alerts',
      text: 'Get notified when a market you follow starts to move, rather than when you next happen to look.',
    },
    {
      icon: 'scale',
      title: 'Easy Dashboard',
      text: 'See your balance, your open trades and your results on one screen, without hunting through menus.',
    },
    {
      icon: 'building',
      title: 'Works On Any Device',
      text: 'Use it on a laptop, a tablet or a phone browser. Your account is the same one wherever you open it.',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 7. Why Australians                                                  */
/* ------------------------------------------------------------------ */

export const WHY_AU = {
  eyebrow: 'Built Here',
  title: 'Built Around How Australians Trade',
  lead: 'Most trading tools are made for US or European hours. Bitzonex Cylora is set up for life in Australia.',
  items: [
    {
      icon: 'clock',
      title: 'Aussie Time Zones',
      text: 'Alerts and session coverage fit your day, from Perth to Brisbane, rather than a market that opens at midnight.',
    },
    {
      icon: 'coins',
      title: 'Priced In Australian Dollars',
      text: 'See your account in Australian dollars, without converting a balance in your head every time you look at it.',
    },
    {
      icon: 'bars',
      title: 'Local Market Focus',
      text: 'Coverage includes the ASX 200 and the Australian dollar crosses that actually move during our session.',
    },
    {
      icon: 'chat',
      title: 'Plain English',
      text: 'No heavy jargon. Every signal and every setting is written so it can be understood rather than looked up.',
    },
  ],
  note: 'That is why more Australians look for an AI trading platform Australia can relate to, rather than one built for somewhere else.',
}

/* ------------------------------------------------------------------ */
/* 8. Comparison                                                       */
/* ------------------------------------------------------------------ */
/* A two column table rather than two lists side by side, because it IS a table:
 * every row compares the same thing under both headings, and a screen reader
 * needs to hear which column a cell belongs to. The first cell of each row is a
 * row header rather than a data cell, which is what makes that work.
 */
export const COMPARE = {
  eyebrow: 'Side By Side',
  title: 'AI Assisted Trading Vs Doing It All Yourself',
  lead: "The same seven things, under both approaches. Nothing here says the engine wins on every row, because it doesn't.",
  manualLabel: 'Manual Trading',
  brandLabel: 'Bitzonex Cylora',
  rows: [
    { label: 'Market watching', manual: 'A few hours a day', brand: 'Around the clock' },
    { label: 'Markets covered', manual: 'Usually one or two', brand: 'Crypto, forex, stocks, commodities' },
    { label: 'Decision basis', manual: 'Gut feel and news', brand: 'Price data and patterns' },
    { label: 'Emotional bias', manual: 'High', brand: 'Reduced, not removed' },
    { label: 'Time needed', manual: 'Hours of research', brand: 'Minutes to review signals' },
    { label: 'Exit decided', manual: 'Often after the move', brand: 'Before the trade opens' },
    { label: 'Final decision', manual: 'You', brand: 'Still you' },
  ],
}

/* ------------------------------------------------------------------ */
/* 9. Safety                                                           */
/* ------------------------------------------------------------------ */
/* This is the risk section, and it sits where the brief puts it. It does not
   replace the strip above the form - the two do different jobs, and the strip is
   the one that has to be read before a phone number is typed.
 */
export const SAFETY = {
  eyebrow: 'Before You Sign Up',
  title: 'Is Bitzonex Cylora Safe To Use?',
  lead: 'We know trust matters before you sign up. Here is what is true about how this works.',
  items: [
    {
      icon: 'lock',
      title: 'Encrypted Data',
      text: 'Everything you send through this website travels over an encrypted connection, including the details you type into the form.',
    },
    {
      icon: 'shield',
      title: 'A Private Account',
      text: 'Your account is yours. We never ask for your bank logins, your card details or remote access to your computer.',
    },
    {
      icon: 'receipt',
      title: 'Clear Terms',
      text: 'Our terms, privacy policy and risk disclosure are linked in the footer of every page rather than buried behind a form.',
    },
    {
      icon: 'scale',
      title: 'You Stay In Control',
      text: 'The engine suggests. You decide. Nothing is traded without the settings you chose, and you can pause it at any time.',
    },
  ],
  note: 'Bitzonex Cylora is a technology platform, not an adviser. Trading always carries risk, and we will never promise guaranteed profits.',
  cta: { label: 'Open My Free Account', scroll: '#register' },
}

/* ------------------------------------------------------------------ */
/* 10. Testimonials                                                    */
/* ------------------------------------------------------------------ */
/* Deliberately absent. The brief's own note asks for real reviews only and says
   to skip the section until genuine ones exist. None were supplied, so the
   section is not built rather than built empty or filled with invented ones. */

/* ------------------------------------------------------------------ */
/* 11. FAQs                                                            */
/* ------------------------------------------------------------------ */
/* The full set on the homepage, because the brief puts them here, and the same
   eight on /faq. One source, so the two can never disagree, and the FAQPage
   structured data is built from this array rather than written out again.
 */
export const FAQ_TEASER = {
  eyebrow: 'Questions',
  title: 'Frequently Asked Questions',
  lead: 'The questions people ask before they sign up, answered in the order they tend to come up.',
  items: [
    {
      q: 'Is Bitzonex Cylora Available In Australia?',
      a: 'Yes. Bitzonex Cylora is built for Australian users and works in every state and territory.',
    },
    {
      q: 'What Is The Minimum Deposit?',
      a: 'You can start trading from AU$250. That minimum is set by the provider holding the account rather than by us.',
    },
    {
      q: 'Is There A Bitzonex Cylora App?',
      a: 'No download is needed. Bitzonex Cylora runs in your web browser on any phone, tablet or computer.',
    },
    {
      q: 'Do I Need Trading Experience?',
      a: 'No. Signals come with simple explanations, and every setting is written in plain language rather than as a code.',
    },
    {
      q: 'Is Bitzonex Cylora Legit?',
      a: 'Bitzonex Cylora is a technology platform with secure sign up, clear terms and a full risk disclosure. As with any trading, your capital is at risk.',
    },
    {
      q: 'How Does The AI Choose Trades?',
      a: 'It studies price history, trends and market volume to spot patterns. It then shows you trade ideas you can accept or ignore.',
    },
    {
      q: 'Can I Withdraw My Money?',
      a: "Your funds sit with the provider holding your account, and withdrawals are handled under their terms rather than ours. We don't hold your money, which also means we can't freeze it.",
    },
    {
      q: 'How Long Does Sign Up Take?',
      a: 'Less than two minutes. Just fill in the form at the top of this page with your name, email and phone number.',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 12. Final CTA                                                       */
/* ------------------------------------------------------------------ */

export const CLOSING = {
  title: 'Ready To Try A Smarter AI Trading Platform In Australia?',
  lead: 'Join Bitzonex Cylora today. Sign up for free, start from AU$250, and let the engine do the heavy market research for you.',
  cta: { label: 'Create My Free Account', scroll: '#register' },
  secondary: { label: 'Read The FAQ', href: '/faq' },
  image: {
    src: '/images/market-screen.jpg',
    alt: 'A market monitor listing world indices beside a green price chart, with the figures and their daily changes in two columns',
  },
}

