import { COVERAGE } from '../data/home.js'
import { ICONS } from './icons.jsx'

/**
 * The four markets, as a bento.
 *
 * Four cards in a row is what every site does with four things. Here the first
 * and the last take two tracks of a three track grid and the middle two take
 * one, so the block steps in and out instead of sitting in a line. The spans are
 * positional (nth-child), so adding a fifth market degrades the block to an
 * ordinary grid rather than breaking it.
 *
 * No volume, no spread and no percentage is quoted on any of these, because none
 * of those figures has been supplied.
 */
export default function Coverage() {
  return (
    <section className="section" id="markets">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{COVERAGE.eyebrow}</p>
          <h2 className="h2">{COVERAGE.title}</h2>
          <p className="lead">{COVERAGE.lead}</p>
        </header>

        <ul className="markets">
          {COVERAGE.markets.map((market) => {
            const Icon = ICONS[market.icon]
            return (
              <li className="market reveal" key={market.name}>
                <div className="market__top">
                  <span className="market__icon">
                    <Icon size={20} />
                  </span>
                  <h3>{market.name}</h3>
                </div>
                <p>{market.text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
