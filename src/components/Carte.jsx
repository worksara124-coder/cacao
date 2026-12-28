import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { img } from '../data.js'
import Or from './Or.jsx'
import Titre from './Titre.jsx'

gsap.registerPlugin(ScrollTrigger)
const MAX = 250
const Etoile = () => <svg className="ca-etoile" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 0q1.600 20.400 20 24q-18.400 3.600-20 24q-1.600-20.400-20-24Q18.400 20.400 20 0Z" /></svg>

// Carte de vœux à remplir : elle est gardée avec le panier et part avec la commande.
export default function Carte({ carte, changerCarte }) {
  const ref = useRef()
  const [c, setC] = useState(() => carte || { pour: '', message: '', de: '' })
  const [ajoutee, setAjoutee] = useState(!!carte)
  const ecrire = (k) => (e) => { setC({ ...c, [k]: e.target.value }); setAjoutee(false) }
  const envoyer = (e) => {
    e.preventDefault()
    changerCarte({ pour: c.pour.trim(), message: c.message.trim(), de: c.de.trim() }); setAjoutee(true)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.timeline().to('.ca-enveloppe', { y: -26, rotation: -7, duration: 0.3, ease: 'power2.out' }).to('.ca-enveloppe', { y: 0, rotation: 0, duration: 0.8, ease: 'bounce.out' })
  }
  useEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const st = { trigger: '.ca-grille', start: 'top 92%', end: 'top 35%', scrub: 0.7 }
      gsap.timeline({ scrollTrigger: st })
        .from('.ca-coffret', { y: 130, rotation: -8, duration: 1, ease: 'power2.out' }, 0)
        .from('.ca-glisse', { xPercent: -45, yPercent: 14, rotation: -26, duration: 1, ease: 'power2.out' }, 0.15)
        .from('.ca-papier', { rotationY: -38, rotationX: 10, x: 110, transformPerspective: 1300, transformOrigin: '0% 50%', duration: 1, ease: 'power2.out' }, 0)
      const v = ref.current.querySelector('.ca-visuel'), a = gsap.utils.toArray(['.ca-incline'], ref.current); gsap.set(a, { transformPerspective: 1000 })
      const rx = gsap.quickTo(a, 'rotationX', { duration: 0.6 }), ry = gsap.quickTo(a, 'rotationY', { duration: 0.6 })
      const m = (e) => { if (e.pointerType !== 'mouse') return; const r = v.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 16); rx(((e.clientY - r.top) / r.height - 0.5) * -13) }, f = () => { rx(0); ry(0) }
      v.addEventListener('pointermove', m); v.addEventListener('pointerleave', f)
      return () => { v.removeEventListener('pointermove', m); v.removeEventListener('pointerleave', f) }
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="carte" id="carte" ref={ref} aria-label="Votre carte de vœux">
      <Or n={22} />
      <div className="ca-grille">
        <div>
        <div className="ca-visuel" role="img" aria-label="Coffret CACAO noué d'un ruban bordeaux et son enveloppe cachetée">
          <div className="ca-incline">
            <img className="ca-coffret" src={img('carte/coffret.webp')} alt="" />
            <div className="ca-glisse"><img className="ca-enveloppe" src={img('carte/enveloppe.webp')} alt="" /></div>
          </div>
        </div>
          <header><Titre>Un mot|pour la fin d'année</Titre><h3>Votre coffret personnalisé</h3></header>
        </div>
        <form onSubmit={envoyer}>
          <div className="ca-papier"><div className="ca-cadre">
            <Etoile />
            <label className="ca-ligne"><span>Pour</span><input value={c.pour} onChange={ecrire('pour')} maxLength={40} autoComplete="off" /></label>
            <textarea data-lenis-prevent aria-label="Votre message" placeholder="Écrivez votre message ici…" value={c.message} onChange={ecrire('message')} maxLength={MAX} rows={5} required />
            <div className="ca-bas">
              <label className="ca-ligne"><span>De la part de</span><input value={c.de} onChange={ecrire('de')} maxLength={40} autoComplete="off" /></label>
              <span className="ca-compte">{c.message.length} / {MAX}</span>
            </div>
          </div></div>
          <button className="pilule ca-bouton">{ajoutee ? 'Carte ajoutée' : 'Ajouter ma carte'} <svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true"><path d={ajoutee ? 'M5 10l7 7L27 2' : 'M1 10h29M22 2l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          <p className="etat" role="status">{ajoutee && <>Elle partira avec votre commande. <a href="#panier">Voir le panier</a></>}</p>
        </form>
      </div>
    </section>
  )
}
