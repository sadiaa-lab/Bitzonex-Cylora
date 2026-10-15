import { HOW_IT_WORKS_PAGE } from '../data/pages.js'
import { ICONS, ArrowRight } from './icons.jsx'
import PageHero from './PageHero.jsx'
import ClosingCta from './ClosingCta.jsx'

/**
 * The long form of the three steps.
 *
 * The homepage shows the same three as a row of cards with a rail through them,
 * which reads as a summary. Here they are a vertical sequence, which reads as an
 * order, and each one carries a detail line the homepage has no room for.
 *
 * The two sections under it are the parts the homepage cannot carry: what the
 * engine does with the time it is not trading, and what it will never do. The
 * second of those is the more useful one.
 */
export default function HowItWorksPage() {
  const flow = (items) => (
    <ol className="flow">
      {items.map((item) => {
        const Icon = ICONS[item.icon]
        return (
          <li className="flow__item reveal" key={item.n ?? item.title}>
            <div className="flow__side">
              {item.n ? <span className="flow__n">{item.n}</span> : null}
              <span className="flow__icon">
                <Icon size={20} />
              </span>
            </div>
            <div className="flow__body">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              {item.detail ? <span className="flow__detail">{item.detail}</span> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )

  return (
    <>
      <PageHero
        eyebrow={HOW_IT_WORKS_PAGE.hero.eyebrow}
        title={HOW_IT_WORKS_PAGE.hero.title}
        lead={HOW_IT_WORKS_PAGE.hero.lead}
        image={HOW_IT_WORKS_PAGE.hero.image}
      />

      <section className="section">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{HOW_IT_WORKS_PAGE.steps.eyebrow}</p>
            <h2 className="h2">{HOW_IT_WORKS_PAGE.steps.title}</h2>
            <p className="lead">{HOW_IT_WORKS_PAGE.steps.lead}</p>
          </header>

          {flow(HOW_IT_WORKS_PAGE.steps.items)}
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{HOW_IT_WORKS_PAGE.between.eyebrow}</p>
            <h2 className="h2">{HOW_IT_WORKS_PAGE.between.title}</h2>
            <p className="lead">{HOW_IT_WORKS_PAGE.between.lead}</p>
          </header>

          {flow(HOW_IT_WORKS_PAGE.between.items)}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{HOW_IT_WORKS_PAGE.never.eyebrow}</p>
            <h2 className="h2">{HOW_IT_WORKS_PAGE.never.title}</h2>
            <p className="lead">{HOW_IT_WORKS_PAGE.never.lead}</p>
          </header>

          {flow(HOW_IT_WORKS_PAGE.never.items)}

          <p className="note-line reveal">{HOW_IT_WORKS_PAGE.never.note}</p>
        </div>
      </section>

      <ClosingCta
        title={HOW_IT_WORKS_PAGE.cta.title}
        lead={HOW_IT_WORKS_PAGE.cta.lead}
        action={HOW_IT_WORKS_PAGE.cta.action}
        secondary={HOW_IT_WORKS_PAGE.cta.secondary}
      />
    </>
  )
}
