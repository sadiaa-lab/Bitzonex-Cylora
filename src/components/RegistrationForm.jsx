'use client'

import { useEffect, useRef, useState } from 'react'
import { formatNational, getPhoneFormat } from '../lib/phoneFormat.js'
import {
  parsePhoneInput,
  validateEmail,
  validateName,
  validatePhone,
} from '../lib/phoneRules.js'
import { UNREACHABLE, submitLead } from '../lib/submitLead.js'
import { usePhoneField } from '../lib/usePhoneField.js'
import { useLegal } from './LegalModal.jsx'
import PaymentMarks from './PaymentMarks.jsx'
import PhoneField from './PhoneField.jsx'
import { Alert, Check, Lock, Spinner } from './icons.jsx'

// =========================================================
// The registration form
// =========================================================
// This one component is rendered in two places: the homepage's #register
// section and the contact page. It is never copied. Two copies of a lead form
// drift, and the copy nobody is looking at is the one that breaks.
//
// The ids below are fixed on purpose (firstName, lastName, email, phone,
// agree, company). Password managers and the audit harness both select on
// them, so renaming one silently breaks autofill.
//
// WIRE FORMAT lives in lib/submitLead.js. Read that file before changing
// anything about how this posts.
// =========================================================

const EMPTY = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  // SHIPS TICKED, at the operator's request on 2026-10-15.
  //
  // The reasoning for it shipping unticked is kept rather than deleted, because
  // none of it has gone away: a pre ticked box is not consent. GDPR Recital 32
  // says silence, pre ticked boxes and inactivity do not constitute it, and
  // Australia's Spam Act wants consent that was actually given. Consent is what
  // the follow up contact rests on, so a box nobody ticked weakens the ground it
  // stands on.
  //
  // The operator owns that call and has made it. What it cost is recorded here
  // rather than discovered later: an empty submit no longer raises a consent
  // error, because there is nothing left unticked to complain about.
  // .arttmp/test-form.mjs asserted both that the box shipped unticked and that
  // an empty submit asked for consent. Both assertions were updated rather than
  // deleted, so this line is still held by the suite.
  agree: true,
  // Honeypot. A real visitor never sees this field, so anything in it came
  // from a script filling every input it could find.
  company: '',
}

// The visible fields, and only these, are validated. `company` is deliberately
// absent: an error message about a field nobody can see would be nonsense.
const VALIDATORS = {
  firstName: (value) => validateName(value, 'first name'),
  lastName: (value) => validateName(value, 'last name'),
  email: validateEmail,
}

// `id` names the form element itself, and it must not collide with the
// homepage's #register section. The anchor that every "create an account" link
// points at is the section, not the form inside it, so if both carried
// "register" then getElementById would return the section and two elements on
// the page would share an id - which is invalid, breaks fragment navigation
// for anything that expects the form, and is exactly the sort of thing a
// document-wide query gets quietly wrong.
export default function RegistrationForm({ id = 'registration-form', compact = false }) {
  const { openLegal } = useLegal()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverError, setServerError] = useState('')

  const { country, onCountryChange, markSettled, toE164 } = usePhoneField('AU')

  // A ref, not state: the guard has to be true on the very next line after a
  // submit starts, and a state update would not have landed yet.
  const submittingRef = useRef(false)

  // Stops the success/failure handlers touching state after the visitor has
  // navigated away mid request.
  const mountedRef = useRef(true)

  // Lets the cleanup below abort a request that is still in flight.
  const controllerRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      // Abort on unmount as well as on timeout, so a slow relay cannot leave a
      // request running against a page that no longer exists.
      controllerRef.current?.abort()
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const countryRef = useRef(country)
  countryRef.current = country

  const validateField = (name, value) => {
    if (name === 'phone') return validatePhone(value)
    if (name === 'agree') {
      return value ? '' : 'Please agree to the Privacy Policy and Terms & Conditions to continue.'
    }
    return VALIDATORS[name](value)
  }

  const handleChange = (name) => (event) => {
    let value = name === 'agree' ? event.target.checked : event.target.value

    if (name === 'phone') {
      markSettled()
      // A pasted full international number is reduced to national digits and,
      // when it carries another country's dial code, the flag moves to match.
      // That is what stops the code being applied twice on submit.
      const parsed = parsePhoneInput(value, countryRef.current)
      if (parsed.iso !== countryRef.current) onCountryChange(parsed.iso)
      const { mask } = getPhoneFormat(parsed.iso)
      value = formatNational(parsed.national, mask)
    }

    if (serverError) setServerError('')
    setValues((prev) => ({ ...prev, [name]: value }))

    // Live validation, but only once the field has been blurred at least once.
    // Validating on the first keystroke tells the visitor their email is
    // invalid when they have typed one character of it.
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }))
    }
  }

  const handleBlur = (name) => () => {
    setTouched((prev) => ({ ...prev, [name]: true }))
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values[name]) }))
  }

  const handleCountryChange = (iso) => {
    onCountryChange(iso)
    if (touched.phone) {
      // Re-check against the newly chosen dial code rather than leaving an
      // error that referred to the old one on screen.
      setErrors((prev) => ({ ...prev, phone: validatePhone(values.phone) }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    // Belt and braces on top of the disabled button: two submits can be
    // queued by a double click before React has re-rendered anything.
    if (submittingRef.current) return
    setServerError('')

    // The honeypot check actually runs. A hidden field that is collected and
    // then ignored costs a visitor nothing and stops nothing.
    if (values.company) {
      // Silently accepted, then dropped. Telling a bot it was caught only
      // teaches whoever wrote it to try again differently.
      setStatus('idle')
      return
    }

    const nextErrors = {}
    Object.keys(VALIDATORS).forEach((name) => {
      nextErrors[name] = VALIDATORS[name](values[name])
    })
    nextErrors.phone = validatePhone(values.phone)
    nextErrors.agree = values.agree
      ? ''
      : 'Please agree to the Privacy Policy and Terms & Conditions to continue.'

    setErrors(nextErrors)
    setTouched({ firstName: true, lastName: true, email: true, phone: true, agree: true })

    if (Object.values(nextErrors).some(Boolean)) {
      // Send focus to the first problem so a keyboard or screen reader user is
      // not left to hunt for it.
      const firstBad = ['firstName', 'lastName', 'email', 'phone', 'agree'].find((n) => nextErrors[n])
      document.getElementById(firstBad)?.focus()
      return
    }

    setStatus('submitting')
    submittingRef.current = true

    const controller = new AbortController()
    controllerRef.current = controller
    // Matches submitLead's own TIMEOUT_MS: the relay forwards to the broker
    // synchronously, and a timeout that fires before the broker answers tells
    // the visitor their lead failed when it actually landed.
    timeoutRef.current = setTimeout(() => controller.abort(), 45000)

    let result
    try {
      // The password and offerName the relay expects are added inside
      // submitLead, not here, so the wire format stays readable in one file.
      result = await submitLead(
        {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          phone: toE164(values.phone),
        },
        controller.signal,
      )
    } catch {
      // submitLead handles its own network failures, so reaching here means
      // something unexpected threw. Same wording as the transport failure
      // rather than a second, subtly different sentence for the same thing.
      result = { ok: false, message: UNREACHABLE }
    } finally {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      controllerRef.current = null
      submittingRef.current = false
    }

    if (!mountedRef.current) return

    if (!result.ok) {
      setServerError(result.message)
      setStatus('idle')
      return
    }

    // Registered. The relay may hand back the broker's signup page - when it
    // does, the visitor belongs there. Otherwise the site's own confirmation
    // page. A full navigation either way, so the browser lands on a real
    // document.
    window.location.assign(result.redirectUrl || '/thank-you')
  }

  const errorFor = (name) => (errors[name] && touched[name] ? errors[name] : '')
  const fieldClass = (name) => `field__input${errorFor(name) ? ' is-invalid' : ''}`

  return (
    <form
      id={id}
      className={`form${compact ? ' form--compact' : ''}`}
      onSubmit={handleSubmit}
      // The browser's own tooltips fire on a different schedule from the
      // inline messages below, which reads as two sentences for one problem.
      // Validation is done in JS; `required` stays for assistive technology.
      noValidate
    >
      <div className="form__head">
        <h2 className="form__title">Create Your Account</h2>
        <span className="form__badge">
          <Lock size={14} />
          Secure
        </span>
      </div>

      <div className="form__grid">
        <div className="field">
          <label className="field__label" htmlFor="firstName">
            First Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            required
            maxLength={60}
            placeholder="Jordan"
            value={values.firstName}
            onChange={handleChange('firstName')}
            onBlur={handleBlur('firstName')}
            aria-invalid={Boolean(errorFor('firstName'))}
            aria-describedby={errorFor('firstName') ? 'firstName-error' : undefined}
            className={fieldClass('firstName')}
          />
          {errorFor('firstName') ? (
            <p className="field__error" id="firstName-error">
              {errorFor('firstName')}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="lastName">
            Last Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            autoComplete="family-name"
            required
            maxLength={60}
            placeholder="Clarke"
            value={values.lastName}
            onChange={handleChange('lastName')}
            onBlur={handleBlur('lastName')}
            aria-invalid={Boolean(errorFor('lastName'))}
            aria-describedby={errorFor('lastName') ? 'lastName-error' : undefined}
            className={fieldClass('lastName')}
          />
          {errorFor('lastName') ? (
            <p className="field__error" id="lastName-error">
              {errorFor('lastName')}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="email">
            Email Address <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="you@example.com"
            value={values.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            aria-invalid={Boolean(errorFor('email'))}
            aria-describedby={errorFor('email') ? 'email-error' : undefined}
            className={fieldClass('email')}
          />
          {errorFor('email') ? (
            <p className="field__error" id="email-error">
              {errorFor('email')}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="phone">
            Phone Number <span aria-hidden="true">*</span>
          </label>
          <PhoneField
            id="phone"
            name="phone"
            iso={country}
            onIsoChange={handleCountryChange}
            value={values.phone}
            onChange={handleChange('phone')}
            onBlur={handleBlur('phone')}
            invalid={Boolean(errorFor('phone'))}
            describedBy={errorFor('phone') ? 'phone-error' : undefined}
            placeholder={getPhoneFormat(country).example}
          />
          {errorFor('phone') ? (
            <p className="field__error" id="phone-error">
              {errorFor('phone')}
            </p>
          ) : null}
        </div>
      </div>

      {/* Honeypot. Off screen rather than display:none, so a script that
          checks for hidden fields still fills it. tabIndex={-1} keeps it out
          of the tab order and aria-hidden keeps it out of the a11y tree, so a
          real visitor can never reach it. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input
          id="company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={handleChange('company')}
        />
      </div>

      <div className="form__consent">
        <label className="consent" htmlFor="agree">
          <input
            id="agree"
            name="agree"
            type="checkbox"
            required
            checked={values.agree}
            onChange={handleChange('agree')}
            onBlur={handleBlur('agree')}
            aria-invalid={Boolean(errorFor('agree'))}
            aria-describedby={errorFor('agree') ? 'agree-error' : undefined}
          />
          <span>
            I agree to the{' '}
            <button type="button" className="link" onClick={() => openLegal('privacy')}>
              Privacy Policy
            </button>{' '}
            and the{' '}
            <button type="button" className="link" onClick={() => openLegal('terms')}>
              Terms &amp; Conditions
            </button>
            , and I am happy to be contacted about my account.
          </span>
        </label>
        {errorFor('agree') ? (
          <p className="field__error" id="agree-error">
            {errorFor('agree')}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <div className="form__error" role="alert">
          <Alert size={18} />
          <span>{serverError}</span>
        </div>
      ) : null}

      <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={status === 'submitting'}>
        {status === 'submitting' ? (
          <>
            <Spinner size={18} className="spin" />
            Creating your account
          </>
        ) : (
          <>
            Get Started Free
            <Check size={18} />
          </>
        )}
      </button>

      <p className="form__fine">
        You must be 18 or over to open an account. We never ask for card details or a password on this
        page. Your details travel over an encrypted connection.
      </p>

      {/* Card marks, added at the operator's request. Read the note at the top
          of PaymentMarks.jsx before touching this: the row implies the site
          takes card payments and it does not, which puts it at odds with the
          line of copy directly above it. */}
      <PaymentMarks />
    </form>
  )
}
