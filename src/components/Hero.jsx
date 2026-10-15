import { HERO } from '../data/home.js'
import RegistrationForm from './RegistrationForm.jsx'
import { ArrowRight, Check } from './icons.jsx'

/**
 * The hero, and the registration form.
 *
 * THE BRIEF PUTS THE FORM IN THE HERO, so this section carries id="register" and
 * every call to action on the page scrolls back up to it. That is a real change
 * from the usual arrangement, where the form sits near the foot of the page
 * after the reader has been given a reason to fill it in, and it is what the
 * operator asked for: the ask is the first thing on the page.
 *
 * IT IS STILL ONE FORM COMPONENT. RegistrationForm is rendered here and again on
 * /contact, which is a different page, so the six field ids stay unique across
 * any one document.
 *
 */
export default function Hero() {
  return (
    <section className="hero">
      {/* Three coins, drawn in CSS rather than loaded, positioned inside the
          hero's own bounds so nothing can overflow the viewport.

          Bitcoin is the one that reads as a subject. Ethereum and the currency
          pair behind it are background: smaller, further back, and faded to
          under half opacity so they register as texture rather than as three
          things competing with the headline.

          Decorative, so the whole group is hidden from assistive tech and takes
          no pointer events. See .hero__coins in src/index.css. */}
      <div className="hero__coins" aria-hidden="true">
        <span className="hero__coin hero__coin--btc">₿</span>
        <span className="hero__coin hero__coin--eth">Ξ</span>
        <span className="hero__coin hero__coin--fx">$</span>
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__badge reveal">{HERO.badge}</p>
          <h1 className="hero__title reveal">{HERO.title}</h1>
          <p className="hero__lead reveal">{HERO.lead}</p>

          <ul className="hero__points reveal">
            {HERO.points.map((point) => (
              <li key={point}>
                <Check size={16} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__aside reveal">
          {/* id="register" is on the form's own wrapper rather than on the
              section, so a call to action at the foot of the page lands on the
              fields rather than on the top of the hero.

              There was a one sentence risk strip directly above this card, put
              there because the brief moves the form to the first section and the
              risk material to section nine, which left the ask above the
              downside. The operator asked for it to come out on 2026-10-14. The
              risk wording is still on every page: the footer carries it site
              wide, and the safety section further down this page is the long
              form of it. */}
          <div className="hero__form" id="register">
            <RegistrationForm />
          </div>

          <ul className="hero__chips">
            {HERO.chips.map((chip) => (
              <li key={chip}>
                <Check size={14} />
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
