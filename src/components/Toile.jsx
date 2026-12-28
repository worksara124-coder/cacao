import { useEffect, useRef } from 'react'

// Monte une scène 3D et lui transmet l'avancement du défilement (0 → 1) de sa section.
export default function Toile({ charger, mesure, annoncer, pret }) {
  const ref = useRef()
  useEffect(() => {
    let mort = false, s, defile
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, section = ref.current.closest('section')
    charger().then(async ({ default: S }) => {
      if (mort) return
      s = new S(ref.current, { calme }); s.taille(); await s.charger(annoncer)
      if (mort) { s.r.dispose(); return }
      defile = () => { const r = section.getBoundingClientRect(); s.ts = calme ? (mesure === 'sortie' ? 0 : mesure === 'entree' ? 1 : 0) : mesure === 'sortie' ? Math.max(0, -r.top / r.height) : -r.top / Math.max(1, r.height - innerHeight); if (mesure === 'tour') s.ts = Math.min(1, Math.max(0, s.ts)); else s.ts = Math.min(1, Math.max(-0.6, s.ts)) }
      addEventListener('scroll', defile, { passive: true }); defile(); s.s = s.ts
      s.demarrer(); section.classList.add('en3d'); if (window.__TEST) (window.__s ||= []).push(s)
      pret?.()
    }).catch((e) => { section.classList.add('sans3d'); console.warn('3D indisponible, photos fixes affichées', e) })
    return () => { mort = true; removeEventListener('scroll', defile); s?.fin?.() }
  }, []) // eslint-disable-line
  return <canvas ref={ref} className="toile" aria-hidden="true" />
}
