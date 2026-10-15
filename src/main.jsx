import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const container = document.getElementById('root')

const tree = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// scripts/build.mjs ships every page with its markup already inside #root, so
// hydrate onto that rather than rendering over it. Rendering from scratch
// would throw away the prerendered HTML, repaint the whole page, and undo the
// point of building it statically.
//
// In dev, and on any route where #root is empty, fall back to a plain client
// render.
if (container.hasChildNodes()) hydrateRoot(container, tree)
else createRoot(container).render(tree)
