'use client'

import { useId, useState } from 'react'

/**
 * The accordion used by both the homepage teaser and the FAQ page.
 *
 * Built from buttons and a region per answer rather than <details>, because
 * <details> cannot animate open and gives no control over the marker across
 * browsers. The button carries aria-expanded and aria-controls, so the state
 * is announced rather than merely coloured.
 *
 * `defaultOpen` opens one answer on load. NOTHING ON THIS SITE USES IT any
 * more: both the homepage teaser and the FAQ page start closed, at the
 * operator's request. The prop is kept because the behaviour is worth being
 * able to switch back on in one line, and the reasoning it was built on is
 * still sound for a single question page - an accordion of one closed row is
 * a page with nothing on it.
 */
export default function FaqAccordion({ items, defaultOpen = null, compact = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const uid = useId()

  return (
    <ul className={`faq${compact ? ' faq--compact' : ''}`}>
      {items.map((item, i) => {
        const isOpen = open === i
        const panelId = `${uid}-panel-${i}`
        const buttonId = `${uid}-button-${i}`

        return (
          <li className={`faq__item${isOpen ? ' is-open' : ''}`} key={item.q}>
            <h3 className="faq__q">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="faq__a"
              hidden={!isOpen}
            >
              <p>{item.a}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
