'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { countries } from '../data/countries.js'
import { dialCodeOf } from '../lib/phoneRules.js'
import { ChevronDown } from './icons.jsx'

/**
 * The phone input: a flag and dial code sitting inside the field itself, and a
 * country picker that shows a flag in every row.
 *
 * The picker is a button plus a real listbox (role="listbox" / role="option").
 * The first version was a native <select> stretched invisibly across the
 * prefix. It had keyboard support for free, but its dropdown is drawn by the
 * OS: options are plain text, so no flags appeared in the open list (an emoji
 * workaround renders as letter pairs on Windows), and the popup positions
 * itself anywhere it likes - on small screens it opened to the right, past the
 * edge of the form. Neither is fixable in a native select, which is why the
 * listbox exists: every row carries the same /flags SVG the field shows, and
 * the menu is anchored to the field's right edge so it always opens inside the
 * form.
 *
 * The accessible pattern: the trigger button keeps focus, aria-expanded and
 * aria-activedescendant report the state, and Arrow/Home/End/Enter/Escape drive
 * the list from the keyboard. The picker has no search box - the native one
 * never had one either, and type ahead over 242 countries is something only a
 * mouse user misses.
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
  const [open, setOpen] = useState(false)
  // The keyboard highlighter. Starts on the selected country each time the
  // menu opens, so Enter without any arrows re-picks the current one.
  const [active, setActive] = useState(iso)
  const rootRef = useRef(null)
  const menuRef = useRef(null)
  const listId = useId()

  // The highlight follows the selection while the menu is open, so opening
  // and closing again never leaves it pointing at a country it was not on.
  useEffect(() => {
    if (open) setActive(iso)
  }, [open, iso])

  // Close on a pointer outside the field and on Escape. The trigger button
  // keeps focus the whole time, so closing restores nothing.
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Keep the highlighted row visible while arrowing through the list.
  useEffect(() => {
    if (!open) return
    document
      .getElementById(`${listId}-${active}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, active, listId])

  // Cap the menu to the space that actually exists between the field's right
  // edge and the form's left edge. A CSS guess cannot do this: the form's side
  // padding changes across the breakpoints, and a menu wider than that space
  // hangs past the form on small screens. Measured at open time rather than
  // styled in.
  useLayoutEffect(() => {
    if (!open || !menuRef.current || !rootRef.current) return undefined
    const field = rootRef.current.getBoundingClientRect()
    const form = rootRef.current.closest('form')?.getBoundingClientRect()
    if (!form) return undefined
    const available = field.right - form.left
    menuRef.current.style.maxWidth = `${available}px`
    return undefined
  }, [open])

  const select = (code) => {
    onIsoChange(code)
    setOpen(false)
  }

  const move = (delta) => {
    const index = countries.findIndex((c) => c[0] === active)
    const next = (index + delta + countries.length) % countries.length
    setActive(countries[next][0])
  }

  const onTriggerKeyDown = (event) => {
    // A click on the button toggles the menu, and Enter/Space arrive as
    // clicks, so only the list movement keys are handled here.
    if (!open && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      setOpen(true)
      return
    }
    if (!open) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(countries[0][0])
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(countries[countries.length - 1][0])
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(active)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`phone${invalid ? ' is-invalid' : ''}`} ref={rootRef}>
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
        <ChevronDown size={15} className={`phone__caret${open ? ' is-open' : ''}`} />

        {/* The trigger sits invisibly over the prefix, exactly where the native
            select sat, so the whole flag area is one tap target. */}
        <button
          type="button"
          className="phone__trigger"
          aria-label="Country dialling code"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          {...(open ? { 'aria-activedescendant': `${listId}-${active}` } : {})}
          onClick={() => setOpen((was) => !was)}
          onKeyDown={onTriggerKeyDown}
        />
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

      {/* The menu lives under the root, anchored to the FIELD's right edge (not
          the prefix's), so on small screens it opens inside the form instead of
          running off to the right. */}
      {open ? (
        <ul ref={menuRef} className="phone__menu" id={listId} role="listbox" aria-label="Country dialling code">
          {countries.map(([code, label, dial]) => (
            <li
              key={code}
              id={`${listId}-${code}`}
              data-code={code}
              role="option"
              aria-selected={code === iso}
              className={`phone__opt${code === iso ? ' is-selected' : ''}`}
              // pointerdown fires before the trigger's own blur logic and
              // the preventDefault keeps focus on the trigger button.
              onPointerDown={(event) => {
                event.preventDefault()
                select(code)
              }}
              onClick={() => select(code)}
            >
              <img
                className="phone__flag"
                src={`/flags/${code.toLowerCase()}.svg`}
                alt=""
                width="22"
                height="16"
                loading="lazy"
                decoding="async"
              />
              <span className="phone__opt-label">{label}</span>
              <span className="phone__opt-dial">+{dial}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
