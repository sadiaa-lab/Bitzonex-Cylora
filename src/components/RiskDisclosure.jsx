import { RISK_DISCLOSURE } from '../data/pages.js'
import PageHero from './PageHero.jsx'
import { LegalSections } from './LegalPage.jsx'

/**
 * The Risk Disclosure page.
 *
 * Plain headings and paragraphs throughout, deliberately. Cards and icons made
 * an earlier version of this page look like a set of features, when what it
 * actually is is a list of things that can go wrong. What is left is the shape
 * a document like this should have: a reader can scan the headings, read the
 * one they need, and get on with it.
 *
 * The three warnings at the top are the short version, for the reader who
 * leaves after ten seconds. The numbered clauses underneath are the long one.
 */
export default function RiskDisclosure() {
  return (
    <>
      <PageHero
        eyebrow={RISK_DISCLOSURE.hero.eyebrow}
        title={RISK_DISCLOSURE.hero.title}
        lead={RISK_DISCLOSURE.hero.lead}
      />

      <section className="section legal">
        <div className="container legal__wrap">
          {RISK_DISCLOSURE.warnings.map((warning) => (
            <article className="legal__section legal__section--warn reveal" key={warning.title}>
              <h2>{warning.title}</h2>
              <p>{warning.text}</p>
            </article>
          ))}

          <LegalSections sections={RISK_DISCLOSURE.sections} />
        </div>
      </section>
    </>
  )
}
