import { useEffect, useRef, useState } from 'react'
import { countries } from '../data/countries.js'
import { detectCountry } from './detectCountry.js'
import { toE164 } from './phoneFormat.js'

// =========================================================
// The phone half of a lead form
// =========================================================
// Selected country, the number as typed, and the E.164 value to submit.
// Extracted so the homepage form and the contact page form cannot drift into
// two slightly different versions of the same field, which is exactly what
// happens when each keeps its own copy of the trunk prefix handling.
//
// The country hint comes from the browser's own timezone (see
// detectCountry.js). There is no network lookup here at any point.
// =========================================================

// Australia is the site's target market, so the flag starts there and only
// re-points at the visitor's own country once the default has been on screen
// for a beat. Without the delay the switch happens before the field has been
// looked at, and the "starts on AU" behaviour is never actually observed.
const MIN_AU_VISIBLE_MS = 1600

/**
 * @param {string} defaultCountry ISO 3166-1 alpha-2. This is what the static
 *   prerender bakes in, so it has to stay a plain constant rather than
 *   anything computed at build time.
 */
export function usePhoneField(defaultCountry = 'AU') {
  const [country, setCountry] = useState(defaultCountry)

  // Set the moment the visitor picks a flag or types a number. From then on
  // the timezone hint must not move the field under them.
  const settled = useRef(false)

  useEffect(() => {
    let cancelled = false
    const mountedAt = Date.now()

    const code = detectCountry()
    // An unknown zone, or one that resolves to the default anyway, needs no
    // second render at all.
    if (!code || code === defaultCountry) return undefined
    if (!countries.some((c) => c[0] === code)) return undefined

    const delay = Math.max(0, MIN_AU_VISIBLE_MS - (Date.now() - mountedAt))
    const timer = setTimeout(() => {
      if (!cancelled && !settled.current) setCountry(code)
    }, delay)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [defaultCountry])

  const entry = countries.find((c) => c[0] === country)
  const dial = entry?.[2] ?? 61

  const onCountryChange = (code) => {
    settled.current = true
    setCountry(code)
  }

  // Called on every keystroke so typing also locks the choice in.
  const markSettled = () => {
    settled.current = true
  }

  return {
    country,
    dial,
    onCountryChange,
    markSettled,
    // A function rather than a value: the form reads it once, at submit time,
    // instead of rebuilding the string on every keystroke.
    toE164: (national) => toE164(national, dial),
  }
}
