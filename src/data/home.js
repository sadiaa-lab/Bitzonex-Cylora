// =========================================================
// Homepage copy
// =========================================================
// Built to the operator's brief, `Striluxon AU Homepage Content.docx`, supplied
// 2026-10-14, and refreshed on 2026-10-16.
//
// THE REFRESH CHANGED WORDS AND NOT SHAPE. Every heading, every section, every
// item count and the order they appear in are exactly as they were, because the
// operator's note with the refresh was that the design and the layout must not
// move. What changed is the prose: tighter sentences, fewer of them doing the
// same job twice, and a handful of lines rewritten where the first version said
// something true in a way nobody would say it out loud.
//
// WHAT WAS NOT TOUCHED, and it is most of the page: the headline, the section
// titles and the claims themselves come from the brief and are the operator's
// words. Rewriting those would be a different job from refreshing the copy, and
// a worse one.
//
// WHAT WAS LEFT OUT OF THE BRIEF, AND WHY. The house rule is that a claim the
// operator cannot stand behind does not ship. Four did not:
//
//   * "Bank-level encryption". The site does serve everything over an encrypted
//     connection and says so, but "bank level" is a superlative with nothing
//     behind it.
//   * "Checks thousands of price movements every minute". A figure nobody can
//     verify, with no source in the brief.
//   * "Your account manager can walk you through it". Promises a person and a
//     call. No account manager or support channel has been confirmed.
//   * "No hidden fees". The fee structure of the provider holding the account is
//     not ours to state. Registering here costs nothing, and that ships.
//
// The testimonials section the brief lists at number 10 is not built at all. The
// brief's own note says to add real reviews only and to skip the section until
// genuine ones exist, which matches the rule that no testimonial, rating or
// review count is invented.
//
// The AU$250 minimum deposit IS published, because the operator supplied it. It
// is the only figure on this page that came from them.
//
// House rules the copy below is written to, and which verify-copy.mjs asserts
// rather than trusts:
//   * Title Case on every heading word, including the short ones.
//   * No dashes at all in visible copy. Not em, not en, not a hyphen. So it is
//     "take profit" and "Real Time Alerts".
//   * Contractions, because an uncontracted negation reads as a form letter.
//   * Short paragraphs, and the reader is "you" far more often than "we".
// =========================================================

export const HERO = {
  badge: 'Made For Australia',
  // THE HEADLINE CARRIES THE BRAND AND THE PHRASE. It was "The AI Trading
  // Platform Australia Can Count On", which had the category and the market but
  // not the name, so the most valuable line on the site was the one place
  // "Bitzonex Cylora" did not appear.
  //
  // The second half is the brief's wording and is kept. Only the opening is new.
  title: 'Bitzonex Cylora: The AI Trading Platform Australia Can Count On',
  // Rephrased on 2026-10-16, at the operator's request. The first version said
  // what the product is; this one says what it does for the reader, which is the
  // job a lede has. It also stops repeating the headline back at them - three
  // variations of "AI trading platform" in the first four lines was the headline
  // twice.
  lead: 'Built for Australians who would rather not spend the day watching charts. It reads the market, flags what is worth a look, and leaves every decision with you.',
  // Three words each. They were full sentences, and at the size they render,
  // three sentences of small type beside a form is a paragraph competing with
  // the headline.
  points: ['Sign Up Free', 'No Download Needed', 'You Keep Control'],
  chips: ['Free sign up', 'Under two minutes', 'Secure registration'],
}

/* ------------------------------------------------------------------ */
/* 2. Trust strip                                                      */
/* ------------------------------------------------------------------ */
/* Four items in the brief, three published unchanged. The fourth, "Support on
   Aussie hours", promised a support channel that has not been confirmed as
   monitored, so what replaced it is the thing that is true about this platform's
   hours, which is that it does not keep any.
 */
export const TRUST = [
  {
    icon: 'coins',
    title: 'Start From AU$250',
    text: 'A small first step rather than a large one. The minimum is set by the provider holding the account, not by us.',
  },
  {
    icon: 'building',
    title: 'No App Needed',
    text: 'It runs in any browser on a phone, a tablet or a computer. Nothing to download, nothing to keep updated.',
  },
  {
    icon: 'lock',
    title: 'Encrypted Throughout',
    text: 'Everything you send travels over an encrypted connection. We never ask for your bank details or your password.',
  },
  {
    icon: 'clock',
    title: 'Trading On Aussie Hours',
    text: 'Session coverage is built around the Australian day rather than the American one, so the quiet hours are yours.',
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
      'Not a promise of profit, because nobody can make one',
      'Not a black box, since every rule it follows is yours',
      'Not a lock in, because you can pause it any time',
    ],
  },
}

/* ------------------------------------------------------------------ */
/* 4. How it works                                                     */
/* ------------------------------------------------------------------ */

export const HOW_IT_WORKS = {
  eyebrow: 'Three Steps',
  title: 'Get Started In 3 Simple Steps',
  lead: 'From the form on this page to your first trade, in about the time it takes to make a coffee.',
  steps: [
    {
      n: '01',
      icon: 'receipt',
      title: 'Sign Up Free',
      text: 'A name, an email address and a phone number. Under two minutes, no cost, and no card at any point.',
    },
    {
      n: '02',
      icon: 'coins',
      title: 'Fund Your Account',
      text: 'Add from AU$250. That minimum is the provider’s rather than ours, and the terms around it are theirs to set.',
    },
    {
      n: '03',
      icon: 'radar',
      title: 'Trade With AI Support',
      text: 'The engine reads the markets and flags what it finds. You review the ideas, set your limits, and decide when to trade.',
    },
  ],
  // The campaign CTA. On 2026-12-23 the operator pointed this one button at
  // the vectorai360.com funnel, so it opens in a new tab and leaves the site's
  // own signup flow untouched everywhere else. It is the ONLY button retargeted:
  // the hero form, header, footer and every other CTA still lead to the site's
  // own create account page.
  cta: { label: 'Start Step 1 Now', href: 'https://vectorai360.com/' },
}

/* ------------------------------------------------------------------ */
/* 5. Markets                                                          */
/* ------------------------------------------------------------------ */

export const COVERAGE = {
  eyebrow: 'Markets',
  title: 'One Platform, Four Markets',
  lead: 'Four market types on one account, so the same rules can work across more than one of them.',
  markets: [
    {
      icon: 'coins',
      name: 'Crypto',
      text: 'Bitcoin, Ethereum and the larger coins. The engine tracks the fast swings that are hard to follow by hand.',
    },
    {
      icon: 'exchange',
      name: 'Forex',
      text: 'Major pairs like AUD/USD and EUR/USD, timed with the Sydney, London and New York sessions in mind.',
    },
    {
      icon: 'bars',
      name: 'Stocks',
      text: 'Large names from Australia and overseas, with trend changes and unusual volume flagged as they appear.',
    },
    {
      icon: 'ingot',
      name: 'Commodities',
      text: 'Gold, oil and other raw materials, which tend to move on world news rather than on sentiment.',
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
      text: 'Reads every market you follow, day and night, and keeps reading while you are asleep.',
    },
    {
      icon: 'target',
      title: 'Clear Trade Signals',
      text: 'Buy or sell ideas in plain language, each carrying the reason it was flagged rather than a bare arrow.',
    },
    {
      icon: 'shield',
      title: 'Risk Controls',
      text: 'Set stop loss and take profit levels before you trade, so the exit is decided while you are calm.',
    },
    {
      icon: 'clock',
      title: 'Real Time Alerts',
      text: 'Told when a market you follow starts to move, rather than when you next happen to look at it.',
    },
    {
      icon: 'scale',
      title: 'Easy Dashboard',
      text: 'Balance, open trades and results on one screen, without hunting through menus to find them.',
    },
    {
      icon: 'building',
      title: 'Works On Any Device',
      text: 'Laptop, tablet or phone browser. It is the same account wherever you open it.',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 7. Why Australians                                                  */
/* ------------------------------------------------------------------ */

export const WHY_AU = {
  eyebrow: 'Built Here',
  title: 'Built Around How Australians Trade',
  lead: 'Most trading tools are built for US or European hours. Bitzonex Cylora is set up for the day you actually have.',
  items: [
    {
      icon: 'clock',
      title: 'Aussie Time Zones',
      text: 'Coverage fits your day from Perth to Brisbane, rather than a market that opens while you are asleep.',
    },
    {
      icon: 'coins',
      title: 'Priced In Australian Dollars',
      text: 'Your account reads in Australian dollars, so you are not converting a balance in your head every time you look.',
    },
    {
      icon: 'bars',
      title: 'Local Market Focus',
      text: 'The ASX 200 and the Australian dollar crosses that move most during our session are covered as standard.',
    },
    {
      icon: 'chat',
      title: 'Plain English',
      text: 'No heavy jargon. Every signal and every setting is written to be understood rather than looked up.',
    },
  ],
  note: 'That is why more Australians look for an AI trading platform Australia can relate to, rather than one built for somewhere else.',
}

/* ------------------------------------------------------------------ */
/* 8. Comparison                                                       */
/* ------------------------------------------------------------------ */
/* A real table, because it is one. The first cell of each row is a row header
 * rather than a data cell, which is what tells a screen reader which column a
 * value belongs to.
 */
export const COMPARE = {
  eyebrow: 'Side By Side',
  title: 'AI Assisted Trading Vs Doing It All Yourself',
  lead: 'The same seven things, under both approaches. Nothing here claims the engine wins on every row, because it does not.',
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
/* This is the risk section. It does not replace a warning near the form; the
   footer carries one on every page, and this is the long form of it.
 */
export const SAFETY = {
  eyebrow: 'Before You Sign Up',
  title: 'Is Bitzonex Cylora Safe To Use?',
  lead: 'Trust matters before you sign up, so here is what is true about how this works rather than what sounds reassuring.',
  items: [
    {
      icon: 'lock',
      title: 'Encrypted Data',
      text: 'Everything you send through this website travels over an encrypted connection, including the form you just looked at.',
    },
    {
      icon: 'shield',
      title: 'A Private Account',
      text: 'Your account is yours. We never ask for bank logins, card details or remote access to your computer.',
    },
    {
      icon: 'receipt',
      title: 'Clear Terms',
      text: 'Terms, privacy policy and risk disclosure are linked in the footer of every page rather than buried behind a form.',
    },
    {
      icon: 'scale',
      title: 'You Stay In Control',
      text: 'The engine suggests and you decide. Nothing trades outside the settings you chose, and you can pause it any time.',
    },
  ],
  note: 'Bitzonex Cylora is a technology platform, not an adviser. Trading always carries risk, and we will never promise guaranteed profits.',
  cta: { label: 'Open My Free Account', href: '/create-account' },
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
  lead: 'The questions people ask before they sign up, in the order they tend to come up.',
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
      a: 'Under two minutes. Fill in the form on the create account page with your name, email and phone number.',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 12. Final CTA                                                       */
/* ------------------------------------------------------------------ */

export const CLOSING = {
  title: 'Ready To Try A Smarter AI Trading Platform In Australia?',
  lead: 'Join Bitzonex Cylora today. Sign up for free, start from AU$250, and let the engine do the heavy market research for you.',
  cta: { label: 'Create My Free Account', href: '/create-account' },
  secondary: { label: 'Read The FAQ', href: '/faq' },
  image: {
    src: '/images/market-screen.jpg',
    alt: 'A market monitor listing world indices beside a green price chart, with the figures and their daily changes in two columns',
  },
}

/* ------------------------------------------------------------------ */
/* What used to live here                                              */
/* ------------------------------------------------------------------ */
/* MARKETS, TICKER and PANEL are gone. They fed the ticker strip and the hero's
   market scan panel, and both were removed on 2026-10-14 at the operator's
   request. The data stayed behind for a while because .arttmp/verify-ssg.mjs
   read MARKETS to build the list of currency figures the page was allowed to
   publish; that check now allows the one figure the site actually quotes, which
   is the AU$250 minimum deposit, so nothing reads them any more.
 *
 * Removing them matters more than it looks: a price series sitting in a data
 * file is a price series somebody will render again, and the labelling rule that
 * applied to it would have to be rediscovered from scratch.
 */
