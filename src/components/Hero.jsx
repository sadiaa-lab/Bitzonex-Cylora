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
      {/* The floating coins were here and came out on 2026-10-15 at the
          operator's request. Three discs behind the copy did not make the
          section read as a hero; the background colour did not either, and that
          is what was fixed instead. See .hero in src/index.css for the field
          the section now sits on.

          The section is a band again, with a colour field strong enough to
          separate it from the white sections below it. */}

      <div className="container hero__grid">
        {/* The hero carries no .reveal classes: the headline is the LCP element,
            and gating it behind hydration plus a 0.6s observer driven fade is
            what pushed LCP to 4s on phones. The hero paints with the first
            frame; every section below keeps its scroll reveal. */}
        <div className="hero__copy">
          <p className="hero__badge">{HERO.badge}</p>
          <h1 className="hero__title">{HERO.title}</h1>
          <p className="hero__lead">{HERO.lead}</p>

          <ul className="hero__points">
            {HERO.points.map((point) => (
              <li key={point}>
                <Check size={16} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__aside">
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
