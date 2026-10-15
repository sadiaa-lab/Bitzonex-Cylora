import { REVIEWS_PAGE } from '../data/pages.js'
import { ICONS } from './icons.jsx'
import PageHero from './PageHero.jsx'
import ClosingCta from './ClosingCta.jsx'

/**
 * The reviews page, which contains no reviews.
 *
 * THAT IS THE CONTENT, not a placeholder waiting to be filled in. The operator
 * asked for this page on 2026-10-14; the house rule is that no testimonial,
 * rating or review count is invented, and the homepage brief's own note says to
 * add real reviews only and to skip until genuine ones exist. None have been
 * supplied.
 *
 * So the page does the honest version of what a reviews page does. It says
 * plainly that nothing is published and why, then gives the reader four
 * questions that are worth more than any quote would be - including on this
 * site, which is the part that makes it worth reading rather than a hedge.
 *
 * When real reviews arrive, the list section below takes them and this page
 * becomes an ordinary reviews page. The structure is already a list.
 */
export default function ReviewsPage() {
  return (
    <>
      <PageHero
        eyebrow={REVIEWS_PAGE.hero.eyebrow}
        title={REVIEWS_PAGE.hero.title}
        lead={REVIEWS_PAGE.hero.lead}
      />

      <section className="section">
        {/* Copy on the left, a photograph on the right. The section ran as a
            single column of prose with the whole right half of the page empty
            beside it, and a page about checking things is better off showing
            one of the places you would check than describing it. */}
        <div className="container split">
          <div className="split__body reveal">
            <p className="eyebrow">{REVIEWS_PAGE.empty.eyebrow}</p>
            <h2 className="h2">{REVIEWS_PAGE.empty.title}</h2>

            {REVIEWS_PAGE.empty.paragraphs.map((paragraph) => (
              <p key={paragraph} className="split__text">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="split__figure reveal">
            <img
              src="/images/news-markets.jpg"
              alt="A financial newspaper open at the markets pages, with index charts and daily price tables printed across it"
              width="1000"
              height="800"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{REVIEWS_PAGE.instead.eyebrow}</p>
            <h2 className="h2">{REVIEWS_PAGE.instead.title}</h2>
            <p className="lead">{REVIEWS_PAGE.instead.lead}</p>
          </header>

          <ul className="safety__grid">
            {REVIEWS_PAGE.instead.items.map((item) => {
              const Icon = ICONS[item.icon]
              return (
                <li className="safety__item reveal" key={item.title}>
                  <span className="safety__icon">
                    <Icon size={18} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              )
            })}
          </ul>

          <p className="note-line reveal">{REVIEWS_PAGE.instead.note}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{REVIEWS_PAGE.risk.eyebrow}</p>
            <h2 className="h2">{REVIEWS_PAGE.risk.title}</h2>
            <p className="lead">{REVIEWS_PAGE.risk.lead}</p>
          </header>

          <ul className="checklist reveal">
            {REVIEWS_PAGE.risk.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta
        title={REVIEWS_PAGE.cta.title}
        lead={REVIEWS_PAGE.cta.lead}
        action={REVIEWS_PAGE.cta.action}
        secondary={REVIEWS_PAGE.cta.secondary}
      />
    </>
  )
}
