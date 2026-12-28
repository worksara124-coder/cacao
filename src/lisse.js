import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from './vendor/lenis.js'

// Défilement fluide de toute la page. Il attend la fin de l'intro et se coupe si les animations sont réduites.
gsap.registerPlugin(ScrollTrigger)
// les scènes 3D allongent la page après le chargement : on recalcule alors les repères
let haut = 0, attente
new ResizeObserver(() => { const h = document.documentElement.scrollHeight; if (Math.abs(h - haut) < 2) return; haut = h; clearTimeout(attente); attente = setTimeout(() => ScrollTrigger.refresh(), 120) }).observe(document.body)
let lisse = null
// appelé par main.jsx, une fois l'intro décidée
export function demarrer() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  document.documentElement.classList.add('anim')
  lisse = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false })
  lisse.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lisse.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
  if (document.documentElement.classList.contains('intro-active')) { lisse.stop(); addEventListener('intro-finie', () => lisse.start(), { once: true }) }
}
// bloque la page derrière une fenêtre ouverte
export const figer = (oui) => { if (!lisse || document.documentElement.classList.contains('intro-active')) return; if (oui) lisse.stop(); else lisse.start() }
export const allerA = (y, vite = false) => {
  if (lisse) { lisse.resize(); lisse.scrollTo(y, vite ? { immediate: true, force: true } : { duration: 1.3 }) } else scrollTo(0, y)
}
export const hautDe = (el) => el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
