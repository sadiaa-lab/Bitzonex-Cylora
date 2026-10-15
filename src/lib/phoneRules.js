import { countries } from '../data/countries.js'
import { hasTrunkPrefix } from './phoneFormat.js'

// =========================================================
// Validation and parsing rules for the phone field
// =========================================================
// The field holds the national number only. The dial code lives in the flag
// prefix beside it, which is what makes the leading zero rule below worth
// enforcing rather than silently fixing: if the visitor types "0412 345 678"
// while "+61" is already on screen, the number is about to be sent with the
// country code twice, and they should be told rather than have digits quietly
// removed from under them.
// =========================================================

/** The dial code for an ISO code, as a string. Falls back to Australia. */
export function dialCodeOf(iso) {
  const entry = countries.find(([code]) => code === iso)
  return entry ? String(entry[2]) : '61'
}

// Dial code to ISO. A dial code shared by several countries resolves to the
// one a visitor most likely means when they paste a full number.
const DIAL_ISO = (() => {
  const preferred = { 1: 'US', 7: 'RU' }
  const map = {}
  countries.forEach(([code, , dial]) => {
    if (!(dial in map)) map[dial] = preferred[dial] || code
  })
  return map
})()

/**
 * The country whose dial code prefixes `digits`, or null.
 * Tries the longest prefix first so "8801..." reads as Bangladesh (+880)
 * rather than Vietnam (+84).
 */
function dialForPrefix(digits) {
  for (let len = Math.min(4, digits.length); len >= 1; len--) {
    const iso = DIAL_ISO[digits.slice(0, len)]
    if (iso) return iso
  }
  return null
}

/**
 * Normalise a pasted or typed value into the national number for the country
 * that owns it.
 *
 * A full international number is accepted: "+61412345678", "61412345678" and
 * "0412 345 678" all reduce to national digits, and when the pasted code
 * belongs to a different country the returned `iso` changes so the caller can
 * re-point the flag. That is what stops the dial code being applied twice when
 * the value is rebuilt into E.164 on submit.
 *
 * A leading zero is NOT stripped here. It is kept so validatePhone can reject
 * it with a message that explains why.
 *
 * @returns {{ iso: string, national: string }}
 */
export function parsePhoneInput(raw, currentIso) {
  let digits = String(raw ?? '').replace(/[^\d+]/g, '')
  let iso = currentIso

  if (digits.startsWith('+')) {
    digits = digits.slice(1)
    const matched = dialForPrefix(digits)
    if (matched) {
      iso = matched
      digits = digits.slice(dialCodeOf(matched).length)
    }
  }

  // A pasted number may carry its country code without the "+", e.g.
  // "61412345678" typed into an Australian field.
  const dial = dialCodeOf(iso)
  if (!digits.startsWith('+') && digits.startsWith(dial) && digits.length - dial.length >= 5) {
    digits = digits.slice(dial.length)
  }

  return { iso, national: digits }
}

/**
 * Phone validation, deliberately light: a plausible national number and
 * nothing more. The dial code is carried by the flag, so the check is on the
 * national part only. Six to fifteen digits covers every numbering plan the
 * picker offers without pretending to know each country's rules.
 *
 * @returns {string} an error message, or '' when the value is acceptable
 */
export function validatePhone(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Please enter your phone number.'

  const digits = trimmed.replace(/\D/g, '')
  if (!digits) return 'Please enter your phone number.'

  // Checked before the length rule so the message explains the real problem.
  // Silently dropping the zero here would send a number the visitor never saw.
  if (hasTrunkPrefix(digits)) {
    return 'Please remove the leading 0. The country code is already selected next to the field.'
  }

  if (digits.length < 6 || digits.length > 15) {
    return 'Please enter a phone number between 6 and 15 digits.'
  }

  return ''
}

/**
 * Names: present, and short enough not to be a paragraph.
 *
 * `label` names the field in the message. "Please enter your name" under the
 * Last Name box reads as though the form has lost track of which field it is
 * complaining about, and on a two field name it is worth being exact.
 *
 * @param {string} value
 * @param {string} label e.g. 'first name'
 */
export function validateName(value, label = 'name') {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return `Please enter your ${label}.`
  if (trimmed.length > 60) return `Please keep your ${label} under 60 characters.`
  return ''
}

/**
 * Email. Deliberately the same shape the relay accepts rather than a fully
 * exhaustive RFC pattern, which would reject addresses that work perfectly
 * well in practice. What matters is catching a typo before the lead is sent.
 */
export function validateEmail(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Please enter your email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return 'Please enter a valid email address, like name@example.com'
  }
  return ''
}
