'use client'

import { countries } from '../data/countries.js'
import { dialCodeOf } from '../lib/phoneRules.js'
import { ChevronDown } from './icons.jsx'

/**
 * The phone input: a flag and dial code sitting inside the field itself.
 *
 * The picker is a real <select>, stretched invisibly across the prefix. That
 * keeps the whole control keyboard navigable, hands a phone the native country
 * list, and gets the accessible name and announcement for free, none of which
 * a div based dropdown does without a lot of work.
 *
 * Only the national number goes in the visible box. The dial code lives in the
 * prefix, so the value that gets posted is assembled in the form at submit
 * time, never here.
 *
 * The flag is served from this site's own /flags directory. It is deliberately
 * not a flag CDN: the privacy policy says this site makes no third party
 * requests, and a flag image is not worth breaking that for.
 */
export default function PhoneField({
  id,
  name,
  iso,
  onIsoChange,
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  placeholder,
}) {
  return (
    <div className={`phone${invalid ? ' is-invalid' : ''}`}>
      <div className="phone__prefix">
        <img
          className="phone__flag"
          src={`/flags/${iso.toLowerCase()}.svg`}
          alt=""
          width="22"
          height="16"
          decoding="async"
        />
        <span className="phone__dial">+{dialCodeOf(iso)}</span>
        <ChevronDown size={15} className="phone__caret" />

        {/* The visible control is only a flag and a number, so the select
            carries its own label for anyone not looking at it. */}
        <select
          className="phone__native"
          aria-label="Country dialling code"
          value={iso}
          onChange={(event) => onIsoChange(event.target.value)}
        >
          {countries.map(([code, label, dial]) => (
            <option value={code} key={code}>
              {label} (+{dial})
            </option>
          ))}
        </select>
      </div>

      <input
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required
        maxLength={24}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="phone__input"
      />
    </div>
  )
}
