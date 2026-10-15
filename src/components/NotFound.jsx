import { NOT_FOUND } from '../data/pages.js'
import { ArrowRight, ICONS } from './icons.jsx'

/**
 * The 404 body.
 *
 * This ships as dist/404.html and is served with a real 404 status by the
 * rules in vercel.json, never as a fallback returning the homepage at HTTP
 * 200. A soft 404 tells a crawler that every broken URL is a real page and
 * tells a visitor they landed somewhere they did not.
 *
 * It carries no canonical, because a 404 has no canonical URL to point at.
 *
 * The suggestions are the four pages a visitor who mistyped a URL is most
 * likely to have wanted, rather than a link home and nothing else. The heading
 * sits on the same light band as every other page hero, so the page looks
 * deliberate rather than broken.
 */
export default function NotFound() {
  return (
    <>
      <section className="page-hero page-hero--center">
        <div className="container page-hero__wrap">
          <p className="notfound__code reveal">404</p>
          <p className="eyebrow reveal">{NOT_FOUND.eyebrow}</p>
          <h1 className="page-hero__title reveal">{NOT_FOUND.title}</h1>
          <p className="page-hero__lead reveal">{NOT_FOUND.lead}</p>

          <div className="notfound__actions reveal">
            <a className="btn btn--primary btn--lg" href={NOT_FOUND.cta.href}>
              {NOT_FOUND.cta.label}
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container notfound__wrap">
          <h2 className="notfound__heading reveal">{NOT_FOUND.suggestionsTitle}</h2>
          <ul className="notfound__cards">
            {NOT_FOUND.suggestions.map((item) => {
              const Icon = ICONS[item.icon] ?? ArrowRight
              return (
                <li className="notfound__card reveal" key={item.href}>
                  <a href={item.href}>
                    <span className="notfound__card-icon">
                      <Icon size={20} />
                    </span>
                    <span className="notfound__card-text">
                      <strong>{item.label}</strong>
                      <small>{item.text}</small>
                    </span>
                    <ArrowRight size={17} className="notfound__card-arrow" />
                  </a>
                </li>
              )
            })}
          </ul>

          <p className="notfound__note reveal">{NOT_FOUND.note}</p>
        </div>
      </section>
    </>
  )
}
