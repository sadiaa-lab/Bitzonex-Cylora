import { TRUST } from '../data/home.js'
import { ICONS } from './icons.jsx'

/**
 * The trust strip, directly under the hero.
 *
 * Four claims, and they are the four the brief supplied with one replaced. See
 * TRUST in src/data/home.js: the brief's "support on Aussie hours" promised a
 * support channel that has not been confirmed as monitored, so what replaced it
 * is the thing that is true about this platform's hours, which is that it does
 * not keep any.
 */
export default function TrustStrip() {
  return (
    <section className="trust section-tight" aria-label="Trust">
      <div className="container">
        <ul className="trust__grid">
          {TRUST.map((item) => {
            const Icon = ICONS[item.icon]
            return (
              <li className="trust__card reveal" key={item.title}>
                <span className="trust__icon">
                  <Icon size={20} />
                </span>
                <h2 className="trust__title">{item.title}</h2>
                <p className="trust__text">{item.text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
