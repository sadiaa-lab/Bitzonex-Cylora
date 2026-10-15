import { FAQ_PAGE } from '../data/pages.js'
import PageHero from './PageHero.jsx'
import FaqAccordion from './FaqAccordion.jsx'
import { ArrowRight } from './icons.jsx'

/**
 * The FAQ page.
 *
 * Questions are grouped by topic rather than run as one long accordion, and a
 * topic only opens the one answer a visitor asked for. The jump row at the top
 * exists because a grouped page is harder to skim than a flat one, and the
 * grouping is only worth that cost if a reader can get to their group directly.
 *
 * Every question here feeds the FAQPage JSON-LD in src/data/seo.js, from this
 * same array. The markup can therefore never list a question the page does not
 * show, which is the mismatch Google treats as spam.
 */
export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow={FAQ_PAGE.hero.eyebrow}
        title={FAQ_PAGE.hero.title}
        lead={FAQ_PAGE.hero.lead}
        image={FAQ_PAGE.hero.image}
      />

      <section className="section">
        <div className="container faq-page__wrap">
          <nav className="faq-jump reveal" aria-label="Jump to a topic">
            <ul>
              {FAQ_PAGE.groups.map((group) => (
                <li key={group.title}>
                  <a href={`#faq-${slug(group.title)}`}>{group.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          {FAQ_PAGE.groups.map((group) => (
            <section className="faq-group" id={`faq-${slug(group.title)}`} key={group.title}>
              <h2 className="faq-group__title reveal">{group.title}</h2>
              <div className="reveal">
                {/* No defaultOpen here, unlike the homepage teaser. The
                    homepage shows four questions and opening the first one
                    stops it looking like a closed door. This page shows
                    twenty three across five groups, and opening the first of
                    each would put five answers on screen at once - which is
                    both a very long page and the opposite of what an
                    accordion is for. */}
                <FaqAccordion items={group.items} />
              </div>
            </section>
          ))}

          <div className="faq-page__foot reveal">
            <p>Still stuck on something? Ask us directly and a person will answer.</p>
            <a className="btn btn--primary" href="/contact">
              Contact Us
              <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}

/** "Money And Accounts" -> "money-and-accounts". Anchor ids are not prose, so
    they are the one place a hyphen is allowed. */
function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
