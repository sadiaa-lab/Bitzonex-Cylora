import PageHero from './PageHero.jsx'
import { ArrowRight } from './icons.jsx'

/**
 * The numbered clause list shared by the legal pages.
 *
 * Exported separately because the risk disclosure wants these sections but not
 * the page shell: it opens with its own warnings before the clauses.
 */
export function LegalSections({ sections }) {
  return (
    <>
      {sections.map((section) => (
        <article className="legal__section reveal" key={section.title}>
          <h2>{section.title}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </article>
      ))}
    </>
  )
}

/**
 * Shared body for the Terms and Privacy pages: a hero, an optional callout, the
 * numbered sections, and the date.
 *
 * Both pages render from data, so their heading order is identical by
 * construction. That is what stops one of them quietly drifting to an h3 under
 * an h2 while the other stays correct.
 *
 * The callout prop is passed rather than supplied by the caller as children,
 * because the two pages put their callout in the same place and only the words
 * differ.
 */
export default function LegalPage({ hero, updated, sections, callout }) {
  return (
    <>
      <PageHero eyebrow={hero.eyebrow} title={hero.title} lead={hero.lead} />

      <section className="section legal">
        <div className="container legal__wrap">
          {callout ? (
            <div className="legal__callout reveal">
              <p>{callout.text}</p>
              {callout.link ? (
                <a className="link-arrow" href={callout.link.href}>
                  {callout.link.label}
                  <ArrowRight size={15} />
                </a>
              ) : null}
            </div>
          ) : null}

          <LegalSections sections={sections} />
          <p className="legal__updated">{updated}</p>
        </div>
      </section>
    </>
  )
}
