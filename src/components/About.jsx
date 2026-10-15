import { ABOUT } from '../data/pages.js'
import { CLOSING } from '../data/home.js'
import PageHero from './PageHero.jsx'
import { ICONS } from './icons.jsx'

/**
 * About Us.
 *
 * The page leads with why the thing exists rather than with a founding story
 * nobody can verify. There is no company history, no headcount and no founding
 * date anywhere on it, because none of those details have been supplied and an
 * invented one is worse than a missing one.
 *
 * The third section is the part worth keeping: telling a reader who the
 * platform is NOT for costs sign ups, and it is the only way the "who it is
 * for" section above it means anything.
 */
export default function About() {
  return (
    <>
      <PageHero
        eyebrow={ABOUT.hero.eyebrow}
        title={ABOUT.hero.title}
        lead={ABOUT.hero.lead}
        points={ABOUT.hero.points}
        cta={ABOUT.hero.cta}
        image={ABOUT.hero.image}
      />

      <section className="section" id="story">
        <div className="container split split--reverse story__split">
          {/* The photograph, with a burgundy wash and an inset frame laid over
              it. The overlay is graphic only: it carries no claim and no
              figure, which is the whole reason it is decoration rather than a
              panel. See .story__split in src/index.css. */}
          <div className="split__figure split__figure--designed reveal">
            <img
              src={ABOUT.story.image.src}
              alt={ABOUT.story.image.alt}
              width="1000"
              height="800"
              loading="lazy"
              decoding="async"
            />
            <span className="figure-frame" aria-hidden="true" />
          </div>

          <div className="split__body reveal">
            <p className="eyebrow">{ABOUT.story.eyebrow}</p>
            <h2 className="h2">{ABOUT.story.title}</h2>

            <div className="prose">
              {ABOUT.story.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tint" id="values">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{ABOUT.values.eyebrow}</p>
            <h2 className="h2">{ABOUT.values.title}</h2>
          </header>

          <ul className="values">
            {ABOUT.values.items.map((item) => {
              const Icon = ICONS[item.icon]
              return (
                <li className="value reveal" key={item.title}>
                  <span className="value__icon">
                    <Icon size={22} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section" id="who">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{ABOUT.audience.eyebrow}</p>
            <h2 className="h2">{ABOUT.audience.title}</h2>
          </header>

          <ul className="audience">
            {ABOUT.audience.items.map((item) => (
              <li className="audience__item reveal" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>

          <div className="not-for reveal">
            <h3>{ABOUT.audience.notFor.title}</h3>
            <p>{ABOUT.audience.notFor.text}</p>
          </div>
        </div>
      </section>

      <section className="section section--tint" id="australia">
        <div className="container split">
          <div className="split__body reveal">
            <p className="eyebrow">{ABOUT.australia.eyebrow}</p>
            <h2 className="h2">{ABOUT.australia.title}</h2>
            {ABOUT.australia.paragraphs.map((paragraph) => (
              <p key={paragraph} className="split__text">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="split__figure reveal">
            <img
              src={ABOUT.australia.image.src}
              alt={ABOUT.australia.image.alt}
              width="1000"
              height="800"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* The closing band, matching the homepage's: same two column grid, same
          photograph, same buttons. It ran as copy alone in a single column
          until 2026-10-13, when the operator asked for this one to look like
          the homepage's. The photograph is the same file the homepage uses, on
          purpose - "same as the homepage" was the instruction, and a second
          photograph here would have made it the same shape and a different
          thing. */}
      <section className="closing" aria-labelledby="about-cta-title">
        <div className="container closing__grid">
          <div className="closing__copy reveal">
            <h2 id="about-cta-title">{ABOUT.cta.title}</h2>
            <p>{ABOUT.cta.lead}</p>

            <div className="closing__actions">
              <a className="btn btn--primary btn--lg" href="/" data-scroll={ABOUT.cta.action.scroll}>
                {ABOUT.cta.action.label}
              </a>
              <a className="btn btn--ghost btn--lg" href="/contact">
                Contact Us
              </a>
            </div>
          </div>

          <div className="closing__figure reveal">
            <img
              src={CLOSING.image.src}
              alt={CLOSING.image.alt}
              width="1200"
              height="750"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>
    </>
  )
}
