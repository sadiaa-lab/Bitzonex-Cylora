import { FEATURES } from '../data/home.js'
import { ICONS } from './icons.jsx'

/**
 * Six tools, as a grid of tinted cells rather than six cards.
 *
 * A card grid for a list of six short features is six boxes containing one
 * sentence each, and the boxes do the work the words should be doing. The cells
 * here are separated by a rule and a colour change rather than by elevation, so
 * the block reads as one panel with six compartments in it.
 */
export default function Features() {
  return (
    <section className="section section--tint" id="features">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{FEATURES.eyebrow}</p>
          <h2 className="h2">{FEATURES.title}</h2>
          <p className="lead">{FEATURES.lead}</p>
        </header>

        <ul className="features">
          {FEATURES.items.map((item) => {
            const Icon = ICONS[item.icon]
            return (
              <li className="feature reveal" key={item.title}>
                <span className="feature__icon">
                  <Icon size={20} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
