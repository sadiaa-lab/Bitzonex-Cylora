import { WHAT_IS } from '../data/home.js'

/**
 * What the platform is, in one paragraph, with the honest limits listed beside
 * it.
 *
 * The brief supplies the paragraph as a single block rather than as the three or
 * four short paragraphs the rest of the page uses, and it is kept that way: it
 * is a definition, and breaking a definition across four paragraphs makes it
 * read as a list of features instead of as one answer.
 */
export default function WhatIs() {
  return (
    <section className="section" id="what-is">
      <div className="container split">
        <div className="split__body reveal">
          <p className="eyebrow">{WHAT_IS.eyebrow}</p>
          <h2 className="h2">{WHAT_IS.title}</h2>
          <p className="whatis__body">{WHAT_IS.body}</p>

          <div className="aside-card">
            <h3>{WHAT_IS.aside.title}</h3>
            <ul>
              {WHAT_IS.aside.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="split__figure reveal">
          <img
            src={WHAT_IS.image.src}
            alt={WHAT_IS.image.alt}
            width="1000"
            height="800"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  )
}
