import { SAFETY } from '../data/home.js'
import { ICONS } from './icons.jsx'
import { ArrowRight } from './icons.jsx'

/**
 * The safety section, which is the long form of the risk material.
 *
 * It does not replace the strip above the form. The strip is the one sentence a
 * visitor has to meet before typing a phone number; this is the section that
 * answers the question properly, and the two do different jobs. Both are
 * needed and neither is a substitute for the other.
 *
 * The note under the list is where the brief's own line about guarantees lives,
 * kept because it is the most useful sentence in the section: it says what the
 * platform will never claim.
 */
export default function Safety() {
  return (
    <section className="section safety" id="safety">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{SAFETY.eyebrow}</p>
          <h2 className="h2">{SAFETY.title}</h2>
          <p className="lead">{SAFETY.lead}</p>
        </header>

        <ul className="safety__grid">
          {SAFETY.items.map((item) => {
            const Icon = ICONS[item.icon]
            return (
              <li className="safety__item reveal" key={item.title}>
                <span className="safety__icon">
                  <Icon size={20} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            )
          })}
        </ul>

        <div className="safety__note reveal">
          <p>{SAFETY.note}</p>
          <a className="btn btn--primary btn--lg" href="/" data-scroll={SAFETY.cta.scroll}>
            {SAFETY.cta.label}
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}
