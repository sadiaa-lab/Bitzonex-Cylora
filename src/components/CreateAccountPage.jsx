import { CREATE_ACCOUNT } from '../data/pages.js'
import { Check, ICONS } from './icons.jsx'
import PageHero from './PageHero.jsx'
import RegistrationForm from './RegistrationForm.jsx'
import ClosingCta from './ClosingCta.jsx'

/**
 * The page every call to action points at.
 *
 * The form is the page. Everything above it is the reason to fill it in and
 * everything below it answers the two questions that stop people filling it in:
 * what happens next, and what registering does not do.
 *
 * IT RENDERS THE SAME RegistrationForm THE HOMEPAGE AND /contact RENDER. Three
 * documents, one implementation - the rule is that a lead form is never copied,
 * because two copies drift and the drift shows up as a field that validates on
 * one page and not another. See src/components/RegistrationForm.jsx.
 */
export default function CreateAccountPage() {
  return (
    <>
      <PageHero
        eyebrow={CREATE_ACCOUNT.hero.eyebrow}
        title={CREATE_ACCOUNT.hero.title}
        lead={CREATE_ACCOUNT.hero.lead}
        points={CREATE_ACCOUNT.hero.points}
      />

      {/* Reuses .contact__grid rather than carrying classes of its own. The
          shapes are identical - a wide form beside a narrower column of copy -
          and two sets of classes for one layout is how one of them ends up
          without the responsive rule and stacks wrong on a phone. */}
      <section className="section" id="create-account-form">
        <div className="container contact__grid">
          {/* No heading and no lede above the form. They were here and the
              operator had them taken out on 2026-10-16: the page hero directly
              above already says what the page is for, so a second "Your Details"
              title and a paragraph explaining that this is the same form as the
              homepage were telling the reader what they had just read.

              The form starts the section now, which is also what the page is
              for. The CREATE_ACCOUNT.form entry in src/data/pages.js went with
              them rather than being left unreferenced. */}
          <div className="reveal">
            <RegistrationForm />
          </div>

          <div className="reveal">
            <h2 className="contact__side-title">{CREATE_ACCOUNT.honest.does.title}</h2>
            <ul className="checklist">
              {CREATE_ACCOUNT.honest.does.items.map((item) => (
                <li key={item}>
                  <Check size={16} />
                  {item}
                </li>
              ))}
            </ul>

            <h2 className="contact__side-title">{CREATE_ACCOUNT.honest.doesNot.title}</h2>
            <ul className="checklist">
              {CREATE_ACCOUNT.honest.doesNot.items.map((item) => (
                <li key={item}>
                  <span className="honest__dash" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{CREATE_ACCOUNT.next.eyebrow}</p>
            <h2 className="h2">{CREATE_ACCOUNT.next.title}</h2>
            <p className="lead">{CREATE_ACCOUNT.next.lead}</p>
          </header>

          <ol className="flow">
            {CREATE_ACCOUNT.next.items.map((item) => {
              const Icon = ICONS[item.icon]
              return (
                <li className="flow__item reveal" key={item.n}>
                  <div className="flow__side">
                    <span className="flow__n">{item.n}</span>
                    <span className="flow__icon">
                      <Icon size={20} />
                    </span>
                  </div>
                  <div className="flow__body">
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <ClosingCta
        title={CREATE_ACCOUNT.cta.title}
        lead={CREATE_ACCOUNT.cta.lead}
        action={CREATE_ACCOUNT.cta.action}
        secondary={CREATE_ACCOUNT.cta.secondary}
      />
    </>
  )
}
