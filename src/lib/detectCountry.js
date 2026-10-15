// =========================================================
// Guess the visitor's country for one purpose only: pre
// selecting the flag and dial code in the phone field.
// =========================================================
// PRIVACY: this reads the browser's own timezone setting and nothing else.
// There is deliberately no IP geolocation call here. A geolocation API would
// hand a third party the visitor's IP address in exchange for a convenience
// feature, which is a bad trade and a direct contradiction of the privacy
// policy, where we say this site makes no third party requests.
//
// The guess is never sent anywhere, never blocks the form, and never
// validates anything. Every failure is swallowed: if nothing resolves, the
// caller keeps its own default, which is Australia.
//
// Runs only in the browser, from an effect. The prerender calls
// renderToString in Node, which has no Intl timezone and no window, and the
// baked HTML has to match the client's first render.
// =========================================================

// Timezone to ISO 3166-1 alpha-2. Covers the zones a visitor to an Australian
// site is realistically in, plus the largest zones elsewhere so a visitor from
// overseas still lands on their own flag rather than a wrong one.
const TZ_COUNTRY = {
  // Australia and nearby
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Adelaide': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Darwin': 'AU',
  'Australia/Hobart': 'AU',
  'Australia/Lord_Howe': 'AU',
  'Australia/Eucla': 'AU',
  'Pacific/Auckland': 'NZ',
  'Pacific/Chatham': 'NZ',
  'Pacific/Fiji': 'FJ',

  // Asia and the Middle East
  'Asia/Karachi': 'PK',
  'Asia/Kolkata': 'IN',
  'Asia/Colombo': 'LK',
  'Asia/Dhaka': 'BD',
  'Asia/Kathmandu': 'NP',
  'Asia/Kabul': 'AF',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Muscat': 'OM',
  'Asia/Jerusalem': 'IL',
  'Asia/Beirut': 'LB',
  'Asia/Baghdad': 'IQ',
  'Asia/Shanghai': 'CN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW',
  'Asia/Seoul': 'KR',
  'Asia/Tokyo': 'JP',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Jakarta': 'ID',
  'Asia/Bangkok': 'TH',
  'Asia/Manila': 'PH',
  'Asia/Ho_Chi_Minh': 'VN',

  // Europe
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Istanbul': 'TR',
  'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU',

  // The Americas
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Mexico_City': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Santiago': 'CL',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',

  // Africa
  'Africa/Johannesburg': 'ZA',
  'Africa/Nairobi': 'KE',
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
}

/**
 * The visitor's country, or null when the timezone is not one we carry.
 * Purely local: no network request is made, at any point.
 *
 * @returns {string|null} ISO 3166-1 alpha-2 code
 */
export function detectCountry() {
  if (typeof window === 'undefined') return null
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    return (timezone && TZ_COUNTRY[timezone]) || null
  } catch {
    // Intl unavailable or the timezone could not be resolved. The caller keeps
    // its default.
    return null
  }
}
