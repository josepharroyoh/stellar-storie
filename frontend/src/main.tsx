import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-400-italic.css'
import '@fontsource/andika/latin-700.css'
import '@fontsource/andika/latin-ext-400.css'
import '@fontsource/grandstander/latin-800.css'
import './styles.css'

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('No se encontró #root en index.html')
}

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
