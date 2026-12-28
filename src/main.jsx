import { createRoot } from 'react-dom/client'
import './styles.css'
import { INTRO, INTRO_COULEUR } from './data.js'
import App from './App.jsx'
import { demarrer } from './lisse.js'

// L'intro joue à l'ouverture de l'accueil, sauf si les animations sont réduites.
if (INTRO && ['', '#accueil'].includes(location.hash) && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('intro-active', `intro-${INTRO}`, `intro-${INTRO_COULEUR}`)

demarrer()
createRoot(document.getElementById('root')).render(<App />)
