'use client'

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { PRIVACY, TERMS } from '../data/pages.js'
import { Close } from './icons.jsx'

// =========================================================
// Legal copy, in a dialog
// =========================================================
// The consent checkbox in the form has to link to the Privacy Policy and the
// Terms. Sending the visitor to another page mid form loses everything they
// have typed, so the two documents open over the top of the form instead.
//
// The dialog is a real one: focus moves into it, Escape closes it, focus
// returns to whatever opened it, and the page behind it stops scrolling.
// =========================================================

const LegalContext = createContext(null)

export const useLegal = () => useContext(LegalContext)

const DOCS = {
  privacy: { title: 'Privacy Policy', sections: PRIVACY.sections, updated: PRIVACY.updated },
  terms: { title: 'Terms & Conditions', sections: TERMS.sections, updated: TERMS.updated },
}

export function LegalProvider({ children }) {
  const [doc, setDoc] = useState(null)
  const panelRef = useRef(null)
  const openerRef = useRef(null)
  const titleId = useId()

  const openLegal = useCallback((which) => {
    // Remembered so closing the dialog can put focus back where it was,
    // instead of dumping it at the top of the document.
    openerRef.current = document.activeElement
    setDoc(which)
  }, [])

  const close = useCallback(() => {
    setDoc(null)
    openerRef.current?.focus?.()
    openerRef.current = null
  }, [])

  useEffect(() => {
    if (!doc) return undefined

    const onKey = (event) => {
      if (event.key === 'Escape') {
        close()
        return
      }
      if (event.key !== 'Tab') return
      // Keep Tab inside the dialog. Without this, tabbing walks out into the
      // page behind it, which the visitor cannot see.
      const focusables = panelRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (!focusables || !focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    document.body.classList.add('is-locked')
    panelRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('is-locked')
    }
  }, [doc, close])

  const active = doc ? DOCS[doc] : null

  return (
    <LegalContext.Provider value={{ openLegal }}>
      {children}
      {active ? (
        <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div
            className="modal__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            ref={panelRef}
            tabIndex={-1}
          >
            <div className="modal__head">
              <h2 id={titleId} className="modal__title">
                {active.title}
              </h2>
              <button type="button" className="icon-btn" onClick={close} aria-label="Close">
                <Close size={20} />
              </button>
            </div>

            <div className="modal__body">
              <p className="modal__updated">{active.updated}</p>
              {active.sections.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              ))}
            </div>

            <div className="modal__foot">
              <button type="button" className="btn btn--primary" onClick={close}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </LegalContext.Provider>
  )
}
