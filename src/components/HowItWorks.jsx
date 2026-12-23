import { HOW_IT_WORKS } from '../data/home.js'
import { ICONS } from './icons.jsx'
import { ArrowRight } from './icons.jsx'

/**
 * The three steps, with a dashed rail running through the numbered discs.
 *
 * The rail is the device: it turns three separate cards into one process, which
 * is what the copy says they are. It is drawn by .steps::before and its ends are
 * inset by half a column, which is where the disc centres are.
 */
export default function HowItWorks() {
  return (
    <section className="section section--tint" id="how-it-works">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{HOW_IT_WORKS.eyebrow}</p>
          <h2 className="h2">{HOW_IT_WORKS.title}</h2>
          <p className="lead">{HOW_IT_WORKS.lead}</p>
        </header>

        <ol className="steps steps--three">
          {HOW_IT_WORKS.steps.map((step) => {
            const Icon = ICONS[step.icon]
            return (
              <li className="step reveal" key={step.n}>
                <span className="step__n">{step.n}</span>
                <span className="step__icon">
                  <Icon size={20} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            )
          })}
        </ol>

        <div className="steps__cta reveal">
          {/* The campaign CTA: the one button on the page that opens the 360
              funnel. External, so it opens in a new tab; the rel pair is what
              keeps the new tab from seeing window.opener. */}
          <a
            className="btn btn--primary btn--lg"
            href={HOW_IT_WORKS.cta.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {HOW_IT_WORKS.cta.label}
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}
