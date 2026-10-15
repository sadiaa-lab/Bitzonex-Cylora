import { REGISTER } from '../data/home.js'
import RegistrationForm from './RegistrationForm.jsx'

/**
 * The registration block.
 *
 * The form is rendered once, here, and once more on the contact page. Those
 * are two different pages, so the ids inside stay unique across the document.
 * It is deliberately not repeated on the homepage as well: two forms on one
 * page means two sets of firstName, lastName, email, phone, agree and company
 * ids, which is invalid markup and breaks anything asking for one of those
 * fields by id.
 */
export default function Register() {
  return (
    <section className="section register" id="register">
      <div className="container">
        {/* The heading runs the full width above the two columns rather than
            sitting in one of them. It was in the left column beside the form,
            which made the section read as a two column comparison; a heading
            that spans the container says the section is one thing and the
            columns below it are its two parts. */}
        <header className="head reveal">
          <p className="eyebrow">{REGISTER.eyebrow}</p>
          <h2 className="h2">{REGISTER.title}</h2>
          <p className="lead">{REGISTER.lead}</p>
        </header>

        <div className="register__grid">
          {/* The form takes the left column and the reading position, which is
              the other way round from the template this started from. It is
              the thing the section exists for. */}
          <div className="register__form reveal">
            <RegistrationForm />
          </div>

          <div className="register__intro reveal">
            <div className="register__figure">
              <img
                src={REGISTER.image.src}
                alt={REGISTER.image.alt}
                width="1200"
                height="750"
                loading="lazy"
                decoding="async"
              />
            </div>

            <p className="register__note">{REGISTER.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
