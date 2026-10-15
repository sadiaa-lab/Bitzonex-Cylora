import { WHY_AU } from '../data/home.js'
import { ICONS } from './icons.jsx'
import { CLOSING } from '../data/home.js'

/**
 * Why the platform is set up for Australia, with the photograph of the harbour
 * carrying the section so it is not four cards and a paragraph.
 */
export default function WhyAustralia() {
  return (
    <section className="section" id="why-australia">
      <div className="container">
        <div className="whyau">
          <div className="whyau__figure reveal">
            <img
              src="/images/sydney-harbour-bridge.jpg"
              alt="The Sydney Harbour Bridge seen from the water at sunset, with the city skyline behind it"
              width="1000"
              height="750"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="whyau__body reveal">
            <p className="eyebrow">{WHY_AU.eyebrow}</p>
            <h2 className="h2">{WHY_AU.title}</h2>
            <p className="lead">{WHY_AU.lead}</p>

            <ul className="whyau__list">
              {WHY_AU.items.map((item) => {
                const Icon = ICONS[item.icon]
                return (
                  <li key={item.title}>
                    <span className="whyau__icon">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                )
              })}
            </ul>

            <p className="whyau__note">{WHY_AU.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
