import { CONTACT } from '../data/pages.js'
import PageHero from './PageHero.jsx'
import RegistrationForm from './RegistrationForm.jsx'
import { ArrowRight, Check, ICONS } from './icons.jsx'

/**
 * Contact Us.
 *
 * The brief for this template is built around contact channels: a phone
 * number, a support mailbox, live chat, a registered address and a complaints
 * address. None of those details were supplied, and a contact page listing a
 * number nobody answers is worse than one that offers the route that actually
 * works.
 *
 * So the page leads with the form, which is the one channel this site really
 * has, and says plainly that a person reads it. Everything kept from the brief
 * is the part that does not depend on an unpublished detail.
 *
 * The form here is the same RegistrationForm component as the homepage, not a
 * copy of it. It is given its own `id` so the two forms on two pages cannot
 * collide.
 */
export default function Contact() {
  return (
    <>
      <PageHero
        eyebrow={CONTACT.hero.eyebrow}
        title={CONTACT.hero.title}
        lead={CONTACT.hero.lead}
        points={CONTACT.hero.points}
      />

      <section className="section contact" id="contact-form">
        <div className="container contact__grid">
          <div className="reveal">
            <h2 className="h2 contact__form-title">{CONTACT.form.title}</h2>
            <p className="contact__form-text">{CONTACT.form.text}</p>
            <RegistrationForm id="contact-registration-form" compact />
          </div>

          <div className="contact__side">
            <h2 className="contact__side-title reveal">{CONTACT.after.title}</h2>
            <ul className="expects">
              {CONTACT.after.items.map((item) => {
                const Icon = ICONS[item.icon]
                return (
                  <li className="expects__item reveal" key={item.title}>
                    <span className="expects__icon">
                      <Icon size={19} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--tint" id="before-you-write">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{CONTACT.selfHelp.eyebrow}</p>
            <h2 className="h2">{CONTACT.selfHelp.title}</h2>
            <p className="lead">{CONTACT.selfHelp.lead}</p>
          </header>

          <ul className="related">
            {CONTACT.selfHelp.links.map((link) => (
              <li className="reveal" key={link.label}>
                <a href={link.href} {...(link.scroll ? { 'data-scroll': link.scroll } : {})}>
                  <span>
                    <strong>{link.label}</strong>
                    <small>{link.text}</small>
                  </span>
                  <ArrowRight size={17} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="fraud-watch">
        <div className="container">
          <header className="head reveal">
            <p className="eyebrow">{CONTACT.safety.eyebrow}</p>
            <h2 className="h2">{CONTACT.safety.title}</h2>
            <p className="lead">{CONTACT.safety.lead}</p>
          </header>

          <ul className="checklist">
            {CONTACT.safety.items.map((item) => (
              <li className="reveal" key={item}>
                <Check size={17} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="note-line reveal">{CONTACT.safety.note}</p>
        </div>
      </section>
    </>
  )
}
