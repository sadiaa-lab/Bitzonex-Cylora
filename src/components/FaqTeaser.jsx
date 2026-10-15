import { FAQ_TEASER } from '../data/home.js'
import FaqAccordion from './FaqAccordion.jsx'
import { ArrowRight } from './icons.jsx'

/**
 * The FAQ, in full, on the homepage.
 *
 * The brief puts all eight questions here rather than teasing four and moving
 * the rest to a page, so the homepage carries the whole set. The same array
 * builds the /faq page and the FAQPage structured data, so the three can never
 * disagree about what is being asked.
 *
 * Every panel starts closed. An accordion that starts open reads as an article
 * with a heading in the middle of it, and a visitor who wants an answer can open
 * exactly the one they want.
 */
export default function FaqTeaser() {
  return (
    <section className="section section--tint" id="faq-teaser">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{FAQ_TEASER.eyebrow}</p>
          <h2 className="h2">{FAQ_TEASER.title}</h2>
          <p className="lead">{FAQ_TEASER.lead}</p>
        </header>

        <div className="faq-wrap reveal">
          <FaqAccordion items={FAQ_TEASER.items} />
          <div className="faq-more">
            <a className="link-arrow" href="/faq">
              All The Questions On One Page
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
