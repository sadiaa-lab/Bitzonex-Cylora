import { CLOSING } from '../data/home.js'
import { ArrowRight } from './icons.jsx'
import Photo from './Photo.jsx'

/**
 * The closing band, on the homepage and on the two pages that end with one.
 *
 * It takes its copy from CLOSING unless a page passes its own, which is why the
 * props exist: three pages end with the same band and only the words differ. The
 * alternative was three copies of this markup, and three copies is how one of
 * them ends up without a heading id, or with a button pointing somewhere else.
 *
 * It points at #register rather than carrying a second form, which keeps one set
 * of field ids on the page and one place for the form to be wrong. On the
 * homepage the form is in the hero, so that button scrolls UP - data-scroll does
 * not care which direction it is. On the other two pages it goes home first and
 * then scrolls, which is what App.jsx's link handler does for a section link
 * followed from another route.
 */
export default function ClosingCta({
  title = CLOSING.title,
  lead = CLOSING.lead,
  action = CLOSING.cta,
  secondary = CLOSING.secondary,
}) {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="container closing__grid">
        <div className="closing__copy reveal">
          <h2 id="closing-title">{title}</h2>
          <p>{lead}</p>

          <div className="closing__actions">
            {/* The action is either a section link (a scroll target, which goes
                home first) or an ordinary href. Both shapes are accepted because
                most pages scroll to the form in the hero while the create
                account page sends people to the contact page instead. */}
            <a
              className="btn btn--primary btn--lg"
              href={action.scroll ? '/' : action.href}
              {...(action.scroll ? { 'data-scroll': action.scroll } : {})}
            >
              {action.label}
              <ArrowRight size={18} />
            </a>
            <a className="btn btn--ghost btn--lg" href={secondary.href}>
              {secondary.label}
            </a>
          </div>
        </div>

        <div className="closing__figure reveal">
          <Photo src={CLOSING.image.src} alt={CLOSING.image.alt} width="1200" height="750" />
        </div>
      </div>
    </section>
  )
}
