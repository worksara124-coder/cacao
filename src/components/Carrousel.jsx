import { useCallback, useRef, useState } from 'react'
import { img, TRUFFES } from '../data.js'
import Toile from './Toile.jsx'
import { allerA } from '../lisse.js'
import Titre from './Titre.jsx'

const scene = () => import('../scene/Carrousel.js')
const N = TRUFFES.length

export default function Carrousel() {
  const s = useRef(null), prise = useRef(null)
  const [n, setN] = useState(0)
  const t = TRUFFES[n] || TRUFFES[0], sec = useRef()
  const recevoir = useCallback((x, i) => { s.current = x; setN(i) }, [])
  // Le défilement de la page fait avancer les truffes : flèches et points déplacent donc la page.
  const course = () => { const e = sec.current; return { haut: e.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(e.firstElementChild).top || 0), pas: (e.offsetHeight - e.firstElementChild.offsetHeight) / (N - 1) } }
  const aller = (i) => {
    const k = Math.min(N - 1, Math.max(0, i)), { haut, pas } = course()
    if (pas > 20) allerA(haut + k * pas)
    else { setN(k); s.current?.fixer(k) } // animations réduites : pas de défilement
  }

  const prendre = (e) => { if (e.button || !s.current) return; prise.current = { x: e.clientX, x0: e.clientX, y: scrollY }; e.currentTarget.setPointerCapture(e.pointerId) }
  const bouger = (e) => { const p = prise.current; if (!p) return; p.x = e.clientX; if (Math.abs(p.x - p.x0) > 6) p.glisse = true; const { haut, pas } = course(); if (p.glisse && pas > 20) allerA(Math.min(haut + (N - 1) * pas, Math.max(haut, p.y - ((p.x - p.x0) / s.current.pasPx) * pas)), true) }
  const lacher = (e) => {
    const p = prise.current; prise.current = null; if (!p) return
    const dx = e.type === 'pointercancel' ? 0 : p.x - p.x0
    if (p.glisse) { const { haut, pas } = course(), depart = pas > 20 ? Math.round((p.y - haut) / pas) : n; return aller(depart - (Math.abs(dx) > 45 ? Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / s.current.pasPx)) : 0)) }
    if (e.type === 'pointercancel') return
    // un clic sur une truffe voisine l'amène au centre
    const r = e.currentTarget.getBoundingClientRect(), ecart = (e.clientX - r.left - r.width / 2 - s.current.x0Px) / s.current.pasPx
    if (ecart > 0.5) aller(n + 1)
  }
  const touche = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); aller(n + d) } }

  return (
    <section className="carrousel" aria-label="Nos truffes" aria-roledescription="carrousel" onKeyDown={touche} ref={sec}>
      <div className="colle">
      <div className="c-piste" onPointerDown={prendre} onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={lacher} />
      <Toile charger={scene} mesure="tour" annoncer={recevoir} />
      <div className="c-texte">
      <div className="c-fondu"><div className="c-titre" key={t.nom} aria-live="polite"><Titre>{t.nom}</Titre><h3>{t.type}</h3><p>{t.note}</p></div></div>
      <div className="c-nav">
        <button type="button" aria-label="Truffe précédente" disabled={n === 0} onClick={() => aller(n - 1)}><svg viewBox="0 0 76 22" aria-hidden="true"><path d="M75 11H2M13 1 2 11l11 10" /></svg></button>
        <div className="c-points">{TRUFFES.map((x, i) => <button type="button" key={x.nom} aria-label={x.nom} aria-current={i === n || undefined} onClick={() => aller(i)} />)}</div>
        <button type="button" aria-label="Truffe suivante" disabled={n === N - 1} onClick={() => aller(n + 1)}><svg viewBox="0 0 76 22" aria-hidden="true"><path d="M1 11h73M63 1l11 10-11 10" /></svg></button>
      </div>
      </div>
      <div className="c-zone"><img className="fixe" src={img(`relief/${t.image}.webp`)} alt={`${t.nom}, ${t.type}`} draggable="false" /></div>
      </div>
    </section>
  )
}
