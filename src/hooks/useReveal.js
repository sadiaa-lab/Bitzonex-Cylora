import { useEffect } from 'react'

// =========================================================
// Scroll reveal
// =========================================================
// Fades .reveal elements in as they enter the viewport. Two things make this
// safe to run inside a prerendered page:
//
//   * The hidden state is scoped to `html.js`, and that class is added by a
//     small inline script in index.html's <head>. No JavaScript means no
//     class, which means the content is simply visible. A page whose text
//     depends on a script to become readable is a page that is blank when the
//     script fails.
//
//   * The prerendered markup carries no `is-in` class and the server never
//     runs this, so the baked HTML and the client's first render agree. The
//     classes are only added after hydration, from an effect.
//
// Reduced motion is honoured in CSS rather than here, so the preference is
// respected even if this effect never runs.
// =========================================================

export default function useReveal(key) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.reveal'))
    if (!nodes.length) return undefined

    // No IntersectionObserver (very old browsers, or a test environment):
    // show everything rather than leaving it hidden.
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-in'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          // One shot: once it has been seen there is no reason to keep
          // observing it, and re-animating on every scroll back is noise.
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    nodes.forEach((node, i) => {
      // Anything already on screen at load reveals immediately, staggered a
      // little so a hero does not pop in as one block.
      node.style.transitionDelay = `${Math.min(i, 5) * 55}ms`
      observer.observe(node)
    })

    return () => observer.disconnect()
    // Re-runs per route: the new page's nodes need observing too.
  }, [key])
}
