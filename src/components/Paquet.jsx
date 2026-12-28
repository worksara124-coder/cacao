import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { COFFRETS, COLLECTION } from '../data.js'
import Boite from './Boite.jsx'
import Titre from './Titre.jsx'

gsap.registerPlugin(ScrollTrigger)
const Fleche = () => <svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true"><path d="M1 10h29M22 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const FERME = { xPercent: -14.2, yPercent: -22.5 }

// Les coffrets, posés à même le fond : au défilement, l'un s'envole et le suivant se pose puis s'ouvre.
export default function Paquet() {
  const ref = useRef()
  useEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const s = ref.current, cartes = gsap.utils.toArray('.pq-carte', s); s.classList.add('anime')
      // hors scène : sous l'écran, inclinée, tiroir fermé
      cartes.slice(1).forEach((c) => { gsap.set(c, { autoAlpha: 0 }); gsap.set(c.querySelector('.boite-c'), { yPercent: 70, rotation: -11, scale: 0.86 }); gsap.set(c.querySelectorAll('.b-glisse'), FERME) })
      gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 85%', end: 'top 5%', scrub: 1 } })
        .from('.pq-pile', { y: 170, rotation: 6, ease: 'power2.out', duration: 1 }, 0).fromTo(cartes[0].querySelectorAll('.b-glisse'), FERME, { xPercent: 0, yPercent: 0, ease: 'power1.inOut', duration: 0.8 }, 0.25)
      const montrer = (k) => cartes.forEach((c, i) => c.classList.toggle('devant', i === k)); montrer(0)
      const t = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 46px', end: 'bottom bottom', scrub: 1, onUpdate: (e) => montrer(Math.min(cartes.length - 1, Math.max(0, Math.floor(e.progress * (cartes.length - 0.55) + 0.4)))) } })
      cartes.forEach((c, i) => {
        if (i === cartes.length - 1) return
        const q = i + 0.25, n = cartes[i + 1]
        t.to(c.querySelector('.boite-c'), { yPercent: -120, rotation: i % 2 ? -13 : 13, duration: 0.6, ease: 'power2.in' }, q).to(c, { autoAlpha: 0, duration: 0.2, ease: 'none' }, q + 0.42)
          .to(n, { autoAlpha: 1, duration: 0.18, ease: 'none' }, q + 0.3).to(n.querySelector('.boite-c'), { yPercent: 0, rotation: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, q + 0.3)
          .to(n.querySelectorAll('.b-glisse'), { xPercent: 0, yPercent: 0, duration: 0.45, ease: 'power1.inOut' }, q + 0.55)
      })
      t.to({}, { duration: 0.2 })
      return () => s.classList.remove('anime')
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="paquet" ref={ref} aria-label="Nos coffrets">
      <div className="colle">
        <div className="pq-texte">
          <Titre>Nos coffrets</Titre>
          <h3>{COLLECTION}</h3>
          <a className="pilule" href="#coffrets">Voir les coffrets <Fleche /></a>
        </div>
        <div className="pq-pile">
          {COFFRETS.map((c) => (
            <a key={c.id} className="pq-carte" href="#coffrets" aria-label={`Coffret ${c.nom}`}>
              <Boite c={c} />
              <span className="pq-nom"><Titre as="span">{c.nom}</Titre><span className="pq-note">{c.texte}</span></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
