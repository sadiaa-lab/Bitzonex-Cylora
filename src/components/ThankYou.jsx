import { THANK_YOU } from '../data/pages.js'
import { ArrowRight } from './icons.jsx'

/**
 * The post registration page.
 *
 * It is noindex, has no canonical, and nothing links to it except the form's
 * success path. It is not a landing page and has no reason to sell, so it
 * answers the one question the visitor now has: what happens next, and what to
 * do if nothing arrives.
 *
 * It must never be reached on a failed submit. That is enforced in
 * lib/submitLead.js, which treats an empty or non JSON response body as a
 * failure rather than a success.
 */
export default function ThankYou() {
  return (
    <>
      <section className="page-hero page-hero--center">
        <div className="container page-hero__wrap">
          <p className="eyebrow reveal">{THANK_YOU.eyebrow}</p>
          <h1 className="page-hero__title reveal">{THANK_YOU.title}</h1>
          <p className="page-hero__lead reveal">{THANK_YOU.lead}</p>
        </div>
      </section>

      <section className="section">
        <div className="container thanks__wrap">
          <ol className="thanks__steps">
            {THANK_YOU.steps.map((step) => (
              <li className="thanks__step reveal" key={step.n}>
                <span className="thanks__n">{step.n}</span>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="thanks__note reveal">{THANK_YOU.note}</p>

          <div className="thanks__actions reveal">
            <a className="btn btn--primary" href="/" data-scroll={THANK_YOU.cta.scroll}>
              {THANK_YOU.cta.label}
              <ArrowRight size={17} />
            </a>
            <a className="btn btn--ghost" href={THANK_YOU.faqCta.href}>
              {THANK_YOU.faqCta.label}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
