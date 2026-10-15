import { ArrowRight, Check } from './icons.jsx'

/**
 * The banner every inner page opens with.
 *
 * When a page passes an `image`, the hero becomes two columns: copy on the
 * left, the photograph on the right. When it does not, it stays a single
 * centred column. That one prop is what gives each page its own identity
 * without eight bespoke layouts.
 *
 * `points` renders as the small checked pills under the lede and `cta` as the
 * button beneath that. Both are optional.
 */
export default function PageHero({ eyebrow, title, lead, children, image, points, cta }) {
  const hasImage = Boolean(image)

  return (
    <section className={`page-hero${hasImage ? '' : ' page-hero--center'}`}>
      <div className={`container${hasImage ? '' : ' page-hero__wrap'}`}>
        <div className={hasImage ? 'page-hero__grid' : undefined}>
          <div className="page-hero__copy">
            {eyebrow ? <p className="eyebrow reveal">{eyebrow}</p> : null}
            <h1 className="page-hero__title reveal">{title}</h1>
            {lead ? <p className="page-hero__lead reveal">{lead}</p> : null}

            {points?.length ? (
              <ul className="page-hero__points reveal">
                {points.map((point) => (
                  <li key={point}>
                    <Check size={15} />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}

            {cta ? (
              <div className="page-hero__cta reveal">
                <a
                  className="btn btn--primary btn--lg"
                  href={cta.scroll ? '/' : cta.href}
                  {...(cta.scroll ? { 'data-scroll': cta.scroll } : {})}
                >
                  {cta.label}
                  <ArrowRight size={18} />
                </a>
              </div>
            ) : null}

            {children}
          </div>

          {hasImage ? (
            <div className="page-hero__figure reveal">
              <img
                src={image.src}
                alt={image.alt}
                width="1000"
                height="750"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
