// =========================================================
// Copy for every page that is not the homepage.
// =========================================================
// Kept in data rather than in the components so a page can be revised without
// touching JSX, and so the legal pages in particular have one source that both
// the page and the consent dialog in the form read from.
//
// The legal pages are the one place on this site written WITHOUT contractions.
// Everywhere else the house style is conversational, because a person talking
// to a person says "you'll". A policy that says "you'll" reads as marketing,
// and these are the three documents that have to read as terms rather than as
// sales copy.
// =========================================================

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const ABOUT = {
  hero: {
    eyebrow: 'About Us',
    title: 'About Bitzonex Cylora',
    lead: 'Bitzonex Cylora is an AI trading platform built for people trading from Australia, by a team that got tired of watching charts at two in the morning.',
    points: ['Built for Australian traders', 'No card to register', 'A person replies'],
    cta: { label: 'Create Your Free Account', href: '/create-account' },
    image: {
      src: '/images/team-meeting.jpg',
      alt: 'People sitting around a long wooden table with open laptops in front of them, talking through something on the nearest screen',
    },
  },
  story: {
    eyebrow: 'Why We Built It',
    title: 'The Problem We Kept Running Into',
    paragraphs: [
      'The Australian market day overlaps with the hours most people are at work. By the time you get home the session has moved, and the opportunities you would have taken have already gone.',
      'Sitting up to trade the American session instead is not a fix. Tired decisions are bad decisions, and a person who has been awake for eighteen hours is not at their sharpest when a position turns against them.',
      'So we built the thing we wanted: software that reads the market continuously, follows rules written down in advance, and never gets bored, frightened or impatient. You keep the judgement. It does the reading.',
    ],
    image: {
      src: '/images/workstation-notes.jpg',
      alt: 'Two hands on a laptop keyboard with market charts open on the screens behind them',
    },
  },
  values: {
    eyebrow: 'What We Hold To',
    title: 'Three Things We Will Not Do',
    items: [
      {
        icon: 'shield',
        title: 'We Will Not Promise Returns',
        text: 'No honest trading platform can. If someone offers you a guaranteed percentage, they are either lying or they have not understood the question. We would rather lose the sign up than print a number we cannot back.',
      },
      {
        icon: 'scale',
        title: 'We Will Not Hide The Downside',
        text: 'The risk section sits above the registration form, not buried under it. You should know what you are taking on before we ask for your phone number, and if that costs us the occasional account then it was never the right account.',
      },
      {
        icon: 'lock',
        title: 'We Will Not Sell Your Details',
        text: 'What you type into the form is used to set up your account and get back to you. It is not sold, rented, or handed to a list. The privacy policy says this in more words, and the code does it.',
      },
    ],
  },
  audience: {
    eyebrow: 'Who It Suits',
    title: 'Who Bitzonex Cylora Is For',
    items: [
      {
        title: 'People With A Day Job',
        text: 'You have an interest in the markets and no intention of quitting your job to watch them. The engine holds your rules while you are doing something else.',
      },
      {
        title: 'Traders Who Know What They Want',
        text: 'You have a view about how you trade, and you want it followed without the hesitation that creeps in when money is moving.',
      },
      {
        title: 'Anyone Who Has Been Up Too Late',
        text: 'You have paid the price for a decision made at three in the morning. Automation does not get tired, and it does not chase a loss out of pride.',
      },
    ],
    notFor: {
      title: 'Who It Is Not For',
      text: 'Anyone looking for guaranteed income, a get rich plan, or somebody else to carry the risk. Bitzonex Cylora automates a process. It does not remove the possibility of losing money, and nobody should join who is not comfortable with that.',
    },
  },
  australia: {
    eyebrow: 'Made Here',
    title: 'Built For The Australian Session',
    paragraphs: [
      'Most trading platforms are designed somewhere else, for a market that opens and closes at different times to ours. Bitzonex Cylora is put together with the Australian day in mind, from the currency pairs that move during our session to the way the market never really closes anymore.',
      'That also means the person answering your question is on the same clock you are. Registers and sessions are the two things every platform gets wrong for Australian users, and they are two things we have deliberately built around.',
    ],
    image: {
      src: '/images/sydney-harbour-bridge.jpg',
      alt: 'The Sydney Harbour Bridge seen from the water at sunset, with the city skyline behind it',
    },
  },
  cta: {
    title: 'Start With The Free Account',
    lead: 'Registering costs nothing, asks for three details, and commits you to nothing at all.',
    action: { label: 'Create Your Free Account', href: '/create-account' },
  },
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const CONTACT = {
  hero: {
    eyebrow: 'Contact',
    title: 'Contact Bitzonex Cylora',
    lead: 'Questions about getting started, your account, or how any of it works? Send us your details and we will come back to you.',
    points: ['A person reads it', 'No obligation', 'Australian users'],
  },
  form: {
    title: 'Send Us Your Details',
    text: 'This is the same short form as the homepage, and it is the route that actually works. Tell us what you need and we will answer the question you asked.',
  },
  after: {
    title: 'What Happens Next',
    items: [
      {
        icon: 'chat',
        title: 'A Person Reads It',
        text: 'Your message goes to a person rather than into a queue. We read what you wrote and answer that, not a script that was close enough.',
      },
      {
        icon: 'clock',
        title: 'We Come Back To You',
        text: 'We reply as quickly as we can. If your question needs an answer we do not have, we will say so rather than guess at one.',
      },
      {
        icon: 'shield',
        title: 'No Pressure At All',
        text: 'Asking a question does not commit you to anything. Nobody will follow up trying to talk you into a deposit.',
      },
    ],
  },
  selfHelp: {
    eyebrow: 'Quick Answers',
    title: 'Before You Write To Us',
    lead: 'A fair amount of what people ask is already written down.',
    links: [
      { label: 'How The Engine Works', text: 'From sign up to your first trade, in four steps.', href: '/', scroll: '#how-it-works' },
      { label: 'Read The FAQ', text: 'Answers grouped by topic, including the awkward ones.', href: '/faq' },
      { label: 'What We Actually Are', text: 'The short version, and what we are not.', href: '/about' },
    ],
  },
  safety: {
    eyebrow: 'Fraud Watch',
    title: 'How To Tell It Is Really Us',
    lead: 'Scammers borrow the names of companies people trust, including this one. These four things are true of every genuine message from Bitzonex Cylora.',
    items: [
      'We never ask for your password, your banking PIN, or remote access to your computer.',
      'We never ask you to pay in gift cards, or to send crypto to a personal wallet.',
      'We never promise a guaranteed return or a fixed percentage. A message that does is not from us.',
      'We never call you first about a deposit. Register through this website and nowhere else.',
    ],
    note: 'If somebody contacts you claiming to be Bitzonex Cylora, report it to Scamwatch at scamwatch.gov.au. If you have already sent money, contact your bank straight away.',
  },
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FAQ_PAGE = {
  hero: {
    eyebrow: 'FAQ',
    title: 'Bitzonex Cylora Frequently Asked Questions',
    lead: 'The questions people ask before they sign up, grouped so you can find yours. The same eight are answered on the homepage.',
  },
  // The same eight questions the homepage carries, in the same order and with
  // the same answers. Two questions on one page and not the other is how a site
  // ends up answering the same thing two different ways.
  //
  // Grouped for the FAQ page only. The homepage runs them as one list, because
  // eight grouped questions on a page that is already long is a table of
  // contents in the middle of it, and a reader who scrolled that far is reading
  // rather than looking something up.
  groups: [
    {
      title: 'Getting Started',
      items: [
        {
          q: 'Is Bitzonex Cylora Available In Australia?',
          a: 'Yes. Bitzonex Cylora is built for Australian users and works in every state and territory.',
        },
        {
          q: 'How Long Does Sign Up Take?',
          a: 'Under two minutes. Fill in the form on the create account page with your name, email and phone number.',
        },
        {
          q: 'Is There A Bitzonex Cylora App?',
          a: 'No download is needed. Bitzonex Cylora runs in your web browser on any phone, tablet or computer.',
        },
        {
          q: 'Do I Need Trading Experience?',
          a: 'No. Signals come with simple explanations, and every setting is written in plain language rather than as a code.',
        },
      ],
    },
    {
      title: 'Money And Accounts',
      items: [
        {
          q: 'What Is The Minimum Deposit?',
          a: 'You can start trading from AU$250. That minimum is set by the provider holding the account rather than by us.',
        },
        {
          q: 'Can I Withdraw My Money?',
          a: "Your funds sit with the provider holding your account, and withdrawals are handled under their terms rather than ours. We don't hold your money, which also means we can't freeze it.",
        },
      ],
    },
    {
      title: 'How The AI Works, And The Risk',
      items: [
        {
          q: 'How Does The AI Choose Trades?',
          a: 'It studies price history, trends and market volume to spot patterns. It then shows you trade ideas you can accept or ignore.',
        },
        {
          q: 'Is Bitzonex Cylora Legit?',
          a: 'Bitzonex Cylora is a technology platform with secure sign up, clear terms and a full risk disclosure. As with any trading, your capital is at risk.',
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Create Account                                                      */
/* ------------------------------------------------------------------ */
/* The page every call to action now points at, added at the operator's request
 * on 2026-10-15.
 *
 * IT IS THE THIRD PLACE ONE FORM COMPONENT RENDERS. The homepage carries it in
 * the hero and /contact carries it as the contact route; this page carries it
 * as the thing the page exists for. It is still the same component - the brief's
 * rule is that a lead form is never duplicated, and three renders of one
 * implementation keeps that. What matters is that they are three different
 * documents, so the six field ids stay unique within any one page.
 *
 * Why a page at all, when the hero already has the form: a call to action in the
 * header or at the foot of a long page should land on a page whose whole job is
 * registering, rather than scroll someone back up to a form they have already
 * scrolled past. The hero form stays because the operator's brief puts it there.
 */

export const CREATE_ACCOUNT = {
  hero: {
    eyebrow: 'Get Started',
    title: 'Create Your Free Bitzonex Cylora Account',
    lead: 'Three details, about a minute, and no card. Tell us who you are and we will set your account up and get back to you.',
    points: ['No card required', 'No deposit to register', 'Australian residents'],
  },
  next: {
    eyebrow: 'After You Register',
    title: 'What Happens Next',
    lead: 'Three things, in this order, and none of them involves your bank details.',
    items: [
      {
        n: '1',
        icon: 'receipt',
        title: 'We Check Your Details',
        text: 'Your registration reaches the team that sets up accounts. If something is missing or looks wrong we will ask rather than guess at it.',
      },
      {
        n: '2',
        icon: 'chat',
        title: 'A Person Gets In Touch',
        text: 'Someone contacts you using the email address or phone number you gave us. That is what those details were for, so expect a reply rather than a newsletter.',
      },
      {
        n: '3',
        icon: 'sliders',
        title: 'You Set Your Rules',
        text: 'Once the account is open you choose your markets, your position size and your stop levels. Nothing trades until you have decided those yourself.',
      },
    ],
  },
  honest: {
    eyebrow: 'Before You Fill It In',
    title: 'What Registering Does And Does Not Do',
    does: {
      title: 'What It Does',
      items: [
        'Creates an account and puts you in touch with a person who can answer questions.',
        'Costs nothing, and asks for no payment details at any point.',
        'Puts you under no obligation to deposit or to trade.',
      ],
    },
    doesNot: {
      title: 'What It Does Not Do',
      items: [
        'It does not open a trading account with funds in it. That happens with the provider, under their terms.',
        'It does not commit you to anything. If you decide against it, nothing needs cancelling.',
        'It does not guarantee a result. Trading carries risk, and no platform removes it.',
      ],
    },
  },
  cta: {
    title: 'Still Deciding?',
    lead: 'The FAQ answers the awkward questions, and the risk disclosure sets out what trading actually risks before you commit anything.',
    action: { label: 'Read The FAQ', href: '/faq' },
    secondary: { label: 'Read The Risk Disclosure', href: '/risk-disclosure' },
  },
}

/* ------------------------------------------------------------------ */
/* How It Works                                                        */
/* ------------------------------------------------------------------ */
/* The homepage summarises the three steps on a rail. This page is the long
 * form of them: what happens at each one, what the engine does with the time it
 * is not trading, and what it will never do.
 *
 * That last section is the honest half of the page. Anything can claim to trade
 * well; a piece of software saying what it will not do is worth more.
 *
 * Both pages here were added on 2026-10-14 at the operator's request. They are
 * pages rather than sections, so the homepage stays a summary and the detail
 * lives on a URL that can be linked to.
 */

export const HOW_IT_WORKS_PAGE = {
  hero: {
    eyebrow: 'How It Works',
    title: 'How Bitzonex Cylora Works',
    lead: 'From the form on the homepage to your first trade, in three steps. Here is what happens at each one, and what the engine does with the rules you hand it.',
    image: {
      src: '/images/workstation-notes.jpg',
      alt: 'Two hands on a laptop keyboard with market charts open on the screens behind them',
    },
  },
  steps: {
    eyebrow: 'The Three Steps',
    title: 'From Signing Up To The First Trade',
    lead: 'Each step takes a few minutes, and none of them commits you to anything you cannot undo.',
    items: [
      {
        n: '01',
        icon: 'receipt',
        title: 'Sign Up Free',
        text: 'A first name, a last name, an email address and a phone number. There is no card, no deposit and nothing to cancel if you decide against it.',
        detail: 'The form takes about a minute.',
      },
      {
        n: '02',
        icon: 'coins',
        title: 'Fund Your Account',
        text: 'Add from AU$250 using a payment method that suits you. That minimum is set by the provider holding the account rather than by us, so their terms govern it rather than ours.',
        detail: 'The minimum deposit is the provider’s, not ours.',
      },
      {
        n: '03',
        icon: 'radar',
        title: 'Trade With AI Support',
        text: 'The engine reads price, volume and momentum across the markets you follow and shows you what it found. You review the ideas, set your limits, and decide when to trade.',
        detail: 'Nothing trades without the settings you chose.',
      },
    ],
  },
  between: {
    eyebrow: 'Between Trades',
    title: 'What The Engine Does While It Waits',
    lead: 'Most of the time it is not trading. That is the design, not a fault in it.',
    items: [
      {
        icon: 'radar',
        title: 'It Keeps Reading',
        text: 'Price, volume and momentum are tracked across every market you picked, whether or not a position is open. Watching and acting are separate things.',
      },
      {
        icon: 'clock',
        title: 'It Waits',
        text: 'A system that trades constantly is a system that is guessing. The engine holds when your conditions are not met, even when that means a quiet week.',
      },
      {
        icon: 'receipt',
        title: 'It Writes Everything Down',
        text: 'Every reading that led to a trade, and every rule that matched, is recorded. When something goes wrong you can see why, rather than being told it was market conditions.',
      },
    ],
  },
  never: {
    eyebrow: 'The Limits',
    title: 'What Bitzonex Cylora Will Never Do',
    lead: 'Worth knowing before you sign up, and worth holding us to afterwards.',
    items: [
      {
        icon: 'shield',
        title: 'It Will Not Trade Without A Stop',
        text: 'A trade opens with a stop level and a target already chosen. If you cannot say where a trade ends before it begins, the answer is not to begin it.',
      },
      {
        icon: 'scale',
        title: 'It Will Not Promise A Result',
        text: 'No software can. Losing periods happen to every method, and a platform that tells you otherwise is selling you something other than a platform.',
      },
      {
        icon: 'lock',
        title: 'It Will Not Lock You Out',
        text: 'You can pause the engine, change a rule or take over by hand at any point. Nothing here is built to make leaving difficult.',
      },
    ],
    note: 'Automation takes hesitation and tiredness out of a process. It does not take the risk out of trading, and this page is not a claim that it does.',
  },
  cta: {
    title: 'Start With The Free Account',
    lead: 'Registering asks for three details and costs nothing.',
    action: { label: 'Open My Free Account', href: '/create-account' },
    secondary: { label: 'Read The FAQ', href: '/faq' },
  },
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */
/* THE PAGE EXISTS AND CONTAINS NO REVIEWS, which is the whole point of it.
 *
 * The operator asked for a reviews page on 2026-10-14. The house rule is that
 * no testimonial, rating or review count is invented, and the homepage brief's
 * own note says to add real reviews only and to skip that section until genuine
 * ones exist. None have been supplied.
 *
 * So this page does the honest version of what a reviews page does: it says
 * plainly that none are published and why, and then tells the reader what to
 * check for themselves instead. That is more useful than the alternative, which
 * is three invented quotes with a five star graphic over them - the thing every
 * site in this category does and the reason nobody believes them.
 *
 * When real reviews arrive they go here, and this page becomes a list. The
 * structure is already a list, so it is an edit rather than a rebuild.
 */

export const REVIEWS_PAGE = {
  hero: {
    eyebrow: 'Reviews',
    title: 'Reviews Of Bitzonex Cylora',
    lead: 'There are no reviews on this page yet, because there are none that can be verified. Here is why, and what to look at instead.',
  },
  empty: {
    eyebrow: 'Where They Would Go',
    title: 'Why You Will Not Find Reviews Here',
    paragraphs: [
      'A reviews page usually means three quotes, a first name, a city and a row of gold stars. None of that is difficult to produce and none of it is evidence of anything, which is why it is worth asking where the quotes came from.',
      'There are two honest ways to fill a page like this: collect reviews from account holders who agree to be named, or publish ones that already exist somewhere you can check. Neither has happened yet, so this page has nothing on it.',
      'That is a worse first impression than a wall of five star ratings, and it is the only version that can be stood behind. When real reviews exist, they will appear here with the date and the person they came from.',
    ],
  },
  instead: {
    eyebrow: 'Instead Of Our Word',
    title: 'What To Check Before You Sign Up Anywhere',
    lead: 'These four questions are worth more than any testimonial on any trading site, including this one.',
    items: [
      {
        icon: 'receipt',
        title: 'Ask Who Holds The Money',
        text: 'Your funds sit with the provider holding your account, not with this site. Ask who that is, what happens to your money if they fail, and get the answer in writing.',
      },
      {
        icon: 'scale',
        title: 'Ask What It Costs',
        text: 'Deposits, withdrawals, spreads and any fee charged for holding a position overnight add up. A site that will not put them in one place is telling you something.',
      },
      {
        icon: 'shield',
        title: 'Ask What Happens When You Lose',
        text: 'Every platform looks the same while a trade is winning. Ask what the margin call is, and what happens to your positions if your balance falls below it while you are asleep.',
      },
      {
        icon: 'clock',
        title: 'Ask How You Get Your Money Out',
        text: 'Find the withdrawal terms before you deposit, not after. How long it takes, what it costs, and what identity checks are required on the way out.',
      },
    ],
    note: 'None of those four answers is on a testimonials page, and all four are worth more than one.',
  },
  risk: {
    eyebrow: 'Worth Restating',
    title: 'What You Will Not See On This Page',
    lead: 'This is the part a reviews page usually leaves out.',
    items: [
      'You will not find a return, a win rate or an accuracy percentage here, because there are none that can be verified and an invented one is a claim nobody can stand behind.',
      'You will not find a star rating, a review count or a customer number either, for the same reason.',
      'You will not find a quote here from a person who does not exist, or a customer named without agreeing to be named.',
      'Nobody here will tell you trading is safe. It carries risk, you can lose what you put in, and no amount of social proof changes that.',
    ],
  },
  cta: {
    title: 'Still Want To See For Yourself?',
    lead: 'The account is free, it takes three details, and it commits you to nothing.',
    action: { label: 'Open My Free Account', href: '/create-account' },
    secondary: { label: 'Read The Risk Disclosure', href: '/risk-disclosure' },
  },
}

/* ------------------------------------------------------------------ */
/* Terms & Conditions                                                  */
/* ------------------------------------------------------------------ */

export const TERMS = {
  hero: {
    eyebrow: 'Legal',
    title: 'Terms And Conditions',
    lead: 'The rules that cover your use of the Bitzonex Cylora website and platform. Written so they can be read rather than skimmed.',
  },
  updated: 'Last updated 13 October 2026',
  callout: {
    text: 'The two things worth knowing before you read any further: trading carries real risk, and Bitzonex Cylora is a technology platform rather than a financial adviser.',
    link: { label: 'Read the risk disclosure', href: '/risk-disclosure' },
  },
  sections: [
    {
      title: '1. Who These Terms Are Between',
      body: [
        'These terms are an agreement between you and Bitzonex Cylora, and they cover your use of the bitzonexcylora-au.com website and the platform it describes. By using the website or registering an account you accept them. If you do not accept them, please do not use the site.',
        'You must be 18 years or older to register, and you must have the legal capacity to enter into this agreement.',
      ],
    },
    {
      title: '2. What Bitzonex Cylora Is, And What It Is Not',
      body: [
        'Bitzonex Cylora is a technology platform. It provides software that reads market data and places trades according to rules the account holder configures.',
        'Bitzonex Cylora is not a broker, a dealer, a financial adviser or a custodian. We do not hold your funds, we do not execute orders on our own account, and we do not provide personal or general financial advice.',
        'Nothing on this website is a recommendation to buy or sell any financial instrument. Any decision you make about your money is your own.',
      ],
    },
    {
      title: '3. Accounts And Registration',
      body: [
        'You agree to provide accurate information when you register, and to keep it up to date. You are responsible for the security of your account credentials and for activity that takes place under your account.',
        'We may suspend or close an account where we reasonably believe these terms have been broken or where the law requires it.',
      ],
    },
    {
      title: '4. Risk Acknowledgment',
      body: [
        'Trading financial instruments carries a high level of risk and is not suitable for everyone. The use of leverage means that losses can exceed the amount you initially committed, and you may lose all of the funds in your account.',
        'You acknowledge that no trading system, automated or manual, produces profits consistently, and that past performance is not a reliable indicator of future results.',
        'The full statement of these risks is set out on the risk disclosure page, which forms part of these terms.',
      ],
    },
    {
      title: '5. Your Rules And The Engine',
      body: [
        'The rules you configure govern what the engine does on your account. You are responsible for the rules you set, for the position sizes you allow, and for reviewing them as circumstances change.',
        'You may pause the engine or place trades manually at any time. Bitzonex Cylora does not guarantee that any instruction will be executed at a particular price, particularly in fast or illiquid markets.',
      ],
    },
    {
      title: '6. Third Party Services',
      body: [
        'Accounts introduced through this website are held with third party financial services providers, and their terms and conditions apply to the account and to the funds in it. We do not control those terms and are not responsible for the acts or omissions of those providers.',
        'Where the website links to a third party, that link is not an endorsement of everything that third party does.',
      ],
    },
    {
      title: '7. Availability Of The Service',
      body: [
        'We aim to keep the website and the platform available, but we do not promise uninterrupted access. Maintenance, technical faults, and failures of networks or systems outside our control may interrupt the service.',
        'We may change, suspend or withdraw any part of the service. Where a change is significant we will make reasonable efforts to let account holders know.',
      ],
    },
    {
      title: '8. Limitation Of Liability',
      body: [
        'To the extent permitted by law, Bitzonex Cylora is not liable for trading losses, for lost profits, or for indirect or consequential loss arising from your use of the website or the platform.',
        'Nothing in these terms excludes any guarantee, warranty or right that cannot lawfully be excluded, including those under the Australian Consumer Law. Where our liability cannot be excluded but can be limited, it is limited to the resupply of the service.',
      ],
    },
    {
      title: '9. Intellectual Property',
      body: [
        'The website, its design, its text and the software behind the platform belong to Bitzonex Cylora and are protected by copyright and other laws. You may use the site for your own purposes but you may not copy, resell or redistribute it without permission.',
      ],
    },
    {
      title: '10. Changes To These Terms',
      body: [
        'We may update these terms from time to time. The date at the foot of this page shows when they were last changed. Continuing to use the website after a change means you accept the updated terms.',
      ],
    },
    {
      title: '11. Governing Law',
      body: [
        'These terms are governed by the laws of Australia, and any dispute arising from them is subject to the jurisdiction of the Australian courts.',
      ],
    },
    {
      title: '12. Getting In Touch',
      body: [
        'Questions about these terms can be sent through the form on the contact page, which is the contact route this website publishes.',
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Privacy Policy                                                      */
/* ------------------------------------------------------------------ */

export const PRIVACY = {
  hero: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    lead: 'What Bitzonex Cylora collects, why it collects it, and what it never does with it.',
  },
  updated: 'Last updated 13 October 2026',
  callout: {
    text: 'The short version: we collect what you type into the form, we use it to set up your account and get back to you, we do not sell it, and this site carries no advertising or social trackers. It does use Google Analytics to count visits, which section 4 explains in full.',
  },
  sections: [
    {
      title: '1. What We Collect',
      body: [
        'When you use the registration form we collect the details you type into it: your first name, your last name, your email address and your phone number. Your phone number is recorded with its international dialling code attached.',
        'We also receive the IP address associated with the registration. That address is added by the service that receives the form rather than read by your browser, and it is used to route the enquiry and to limit automated abuse of the form.',
        'This website sets no cookies of its own. Google Analytics sets its own, which section 4 covers: they are used to count visits and pages read, not to build a profile of your browsing for advertising.',
      ],
    },
    {
      title: '2. Why We Collect It',
      body: [
        'We use your details to create and administer your account, to contact you about your registration, and to respond to questions you send us.',
        'We may contact you about the platform and about your account. You can ask us to stop contacting you at any time, and we will stop.',
      ],
    },
    {
      title: '3. Who We Share It With',
      body: [
        'Your details are passed to the financial services provider that will hold your trading account, because that provider needs them to open the account and to meet its own legal obligations.',
        'We do not sell your personal information, we do not rent it, and we do not hand it to marketing lists. We will disclose information where we are required to by law, or where it is necessary to protect the rights or safety of any person.',
      ],
    },
    {
      title: '4. Analytics And Third Party Scripts',
      body: [
        'This website uses Google Analytics 4 to measure how many people visit, which pages they read and how they arrived. The measurement ID is G-FN2NJZN79E.',
        'Google Analytics sets cookies in your browser and records your IP address, which it receives as part of the page request. Google processes that data on its own infrastructure and under its own privacy terms, and we do not control what Google does with it. We see reports, not individual visitors.',
        'There is no advertising pixel on this website, no Meta pixel, no social media tracker, and no embedded video or widget that reports back to another company. Google Analytics is the only analytics here, and it is not used to build advertising audiences.',
        'The other third party contact this website makes is the request that carries your registration form to the service that processes it, and that request happens only when you submit the form. That service receives your IP address as part of the request; your browser does not send it.',
        'If you would rather not be measured, a browser setting or an extension that blocks Google Analytics will stop it, and the site works normally without it.',
      ],
    },
    {
      title: '5. The Figures Shown On This Website',
      body: [
        'The market prices and percentage changes shown in the strip and the scan panel on the homepage are sample figures. They are written into this website rather than fetched from a market feed, they do not change on their own, and they are labelled as samples where they appear.',
        'This website cannot show live prices without making a third party request, which is the thing the section above says it does not do. The two promises are the same promise.',
      ],
    },
    {
      title: '6. How Your Country Is Pre Selected',
      body: [
        'The phone field on the registration form starts on Australia, because that is the market this site serves. If your browser reports a different time zone, the field may change to the country that matches it.',
        'That detection happens entirely inside your browser, using the time zone your device already reports. This website does not call an IP geolocation service, because doing so would hand a third party your IP address for the sake of a convenience feature we can manage without.',
      ],
    },
    {
      title: '7. How Long We Keep It',
      body: [
        'We keep your registration details for as long as your account is active, and afterwards for the period our legal and accounting obligations require. When that period ends the information is deleted or made anonymous.',
      ],
    },
    {
      title: '8. Keeping It Safe',
      body: [
        'Data sent through this website travels over an encrypted connection. Access to registration records is limited to the people who need it to do their jobs.',
        'No system is perfectly secure, and we do not claim otherwise. If a breach ever affects your information, we will tell you and the relevant regulator as the law requires.',
      ],
    },
    {
      title: '9. Your Choices And Your Rights',
      body: [
        'You can ask to see the personal information we hold about you, ask us to correct it if it is wrong, or ask us to delete it where we are not required to keep it. You can also ask us to stop contacting you.',
        'Under the Australian Privacy Principles you have the right to make a complaint about how your information has been handled. Send it to us first through the contact page and we will deal with it.',
      ],
    },
    {
      title: '10. Children',
      body: [
        'This website is intended for people aged 18 and over. We do not knowingly collect information from anyone under that age. If you believe a minor has provided us with personal information, contact us and we will remove it.',
      ],
    },
    {
      title: '11. Changes To This Policy',
      body: [
        'If this policy changes, the date at the foot of this page will change with it, and the updated policy will appear here.',
      ],
    },
    {
      title: '12. Getting In Touch',
      body: [
        'Questions about this policy, or about the information we hold, can be sent through the form on the contact page. That form is the contact route this website publishes.',
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Risk Disclosure                                                     */
/* ------------------------------------------------------------------ */

export const RISK_DISCLOSURE = {
  hero: {
    eyebrow: 'Legal',
    title: 'Risk Disclosure',
    lead: 'What trading actually risks, written so it can be understood rather than skipped. Read this before you open an account.',
  },
  warnings: [
    {
      title: 'You Can Lose More Than You Expect',
      text: 'Trading with leverage means a small movement in the market produces a large movement in your account, in both directions. Losses can reach the whole of your deposit, and in some products you can owe more than you put in. Only trade with money whose loss would not change how you live.',
    },
    {
      title: 'Automation Does Not Remove Risk',
      text: 'Bitzonex Cylora follows the rules you set, accurately and without hesitation. It cannot make a losing strategy profitable, and it cannot know something the market does not. Software is better than a tired person at following a plan. It is not better than the market.',
    },
    {
      title: 'Prices Can Move Past Your Stop',
      text: 'A stop level is an instruction to close a trade, not a promise about the price you will get. In fast markets, around news, or when trading is thin, a trade can close well beyond the level you set. This is called slippage, and it happens to every platform.',
    },
  ],
  sections: [
    {
      title: 'Leverage And Margin',
      body: [
        'Leverage lets you control a position larger than the money you have set aside for it. That amplifies gains and losses equally, and the losses are the half that matters here. A small adverse move in the market can eliminate a large share of your balance.',
        'If the value of your account falls below the margin required to hold your positions, the provider holding your account may close those positions without asking you first. This can happen at a loss, and it can happen while you are asleep.',
      ],
    },
    {
      title: 'Market Risk',
      body: [
        'Prices move for reasons nobody can fully predict: interest rate decisions, employment figures, elections, company results, and events with no warning at all. A method that has worked for a long time can stop working, and there is no way to know in advance that it has.',
        'Crypto markets trade every day of the year, including weekends and public holidays, and they can move sharply when liquidity is thin.',
      ],
    },
    {
      title: 'Volatility And Gapping',
      body: [
        'Prices do not always move smoothly from one level to the next. They can jump, leaving no opportunity to close a trade at the level you intended. This is most common overnight, over a weekend, and immediately after a major announcement.',
      ],
    },
    {
      title: 'Technology And Execution Risk',
      body: [
        'An automated platform depends on software, on your internet connection, and on the systems of the provider executing the trades. Any of those can fail. An outage can prevent a position being opened or closed at the moment that mattered most.',
        'Internet connectivity problems, power failures and faults at any point in the chain are outside our control and outside the control of any platform.',
      ],
    },
    {
      title: 'Sample Figures On This Website',
      body: [
        'The prices and percentage changes shown on the homepage are sample figures written into the website, not live market data. They are labelled as such where they appear. Nothing on this website should be read as a current quotation for any instrument.',
      ],
    },
    {
      title: 'Past Performance',
      body: [
        'Any chart, result or example showing what happened previously describes the past. It is not evidence about what happens next. A method with a strong record can lose money for a long stretch, and the length of that stretch is not knowable in advance.',
      ],
    },
    {
      title: 'No Financial Advice',
      body: [
        'Bitzonex Cylora is a technology platform. We are not a licensed financial adviser, we do not know your circumstances, and nothing on this website is personal or general advice about whether trading suits you.',
        'If you are unsure whether trading is appropriate for your situation, speak to a licensed adviser who can take your full circumstances into account before you commit any money.',
      ],
    },
    {
      title: 'Third Party And Counterparty Risk',
      body: [
        'Your funds and your trades sit with a third party financial services provider rather than with us. The terms you agree to are theirs. If that provider fails or becomes insolvent, recovering your funds depends on their arrangements and on the protections that apply to them, not on us.',
      ],
    },
    {
      title: 'Before You Start',
      body: [
        'Ask yourself three questions. Can you afford to lose the money you are considering? Do you understand the product you are trading? Would a loss change how you pay your bills?',
        'If the answer to the last one is yes, the amount is too large. That test costs nothing and it is more useful than any chart.',
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Thank you                                                           */
/* ------------------------------------------------------------------ */

export const THANK_YOU = {
  eyebrow: 'Registration Received',
  title: 'Thanks, We Have Your Details',
  lead: 'Your registration has come through. Here is what happens next, and what to do if you do not hear from us.',
  steps: [
    {
      n: '1',
      title: 'We Check Your Details',
      text: 'Your registration has been passed to the team that sets up accounts. If anything is missing or does not look right, we will get in touch rather than guess.',
    },
    {
      n: '2',
      title: 'A Person Gets In Touch',
      text: 'Someone will contact you using the email address or the phone number you gave us. That is what the details were for, so expect a reply rather than a newsletter.',
    },
    {
      n: '3',
      title: 'You Set Your Rules',
      text: 'Once your account is open you choose your markets, your position size and your stop levels. Nothing trades until you have decided those for yourself.',
    },
  ],
  note: 'We do not ask for card details, bank logins or remote access to your computer at any point. If a message asking for any of those arrives claiming to be us, it is not from us.',
  cta: { label: 'Read How The Engine Works', href: '/', scroll: '#how-it-works' },
  faqCta: { label: 'Read The FAQ', href: '/faq' },
}

/* ------------------------------------------------------------------ */
/* 404                                                                 */
/* ------------------------------------------------------------------ */

export const NOT_FOUND = {
  eyebrow: 'Page Not Found',
  title: 'That Page Is Not Here',
  lead: 'The address you followed does not exist on bitzonexcylora-au.com. It may have been mistyped, or the page may have moved.',
  cta: { label: 'Back To The Homepage', href: '/' },
  suggestionsTitle: 'Where You Probably Meant To Go',
  suggestions: [
    {
      icon: 'building',
      label: 'About Bitzonex Cylora',
      text: 'What the platform is, and what we will not claim.',
      href: '/about',
    },
    {
      icon: 'chat',
      label: 'Contact Us',
      text: 'Send us a question and a person will reply.',
      href: '/contact',
    },
    {
      icon: 'receipt',
      label: 'Frequently Asked Questions',
      text: 'Grouped answers, including the awkward ones.',
      href: '/faq',
    },
    {
      icon: 'shield',
      label: 'Risk Disclosure',
      text: 'What trading actually risks, before you commit anything.',
      href: '/risk-disclosure',
    },
  ],
  note: 'If you typed the address yourself, check the spelling. Everything on this site lives under bitzonexcylora-au.com.',
}
