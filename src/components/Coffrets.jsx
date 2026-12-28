import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { COFFRETS, COLLECTION } from '../data.js'
import Boite from './Boite.jsx'
import Titre from './Titre.jsx'

gsap.registerPlugin(ScrollTrigger)

// Trois boîtes à tiroir : le tiroir glisse hors de son étui pendant le défilement.
export default function Coffrets({ ajouter }) {
  const ref = useRef()
  const [ok, setOk] = useState('')
  useEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('li', ref.current).forEach((li, i) => {
        const rang = innerWidth > 760 ? i : 0, tiroir = li.querySelectorAll('.b-glisse')
        gsap.timeline({ scrollTrigger: { trigger: li, start: `top ${92 - rang * 7}%`, end: `top ${34 - rang * 7}%`, scrub: 0.7 } })
          .fromTo(tiroir, { xPercent: -14.2, yPercent: -22.5 }, { xPercent: 0, yPercent: 0, ease: 'power1.inOut', duration: 1 }, 0)
          .from(li.querySelector('.b-pose'), { y: 90, rotation: -5, ease: 'power2.out', duration: 0.8 }, 0)
      })
      const fins = gsap.utils.toArray('.boite-c', ref.current).map((b) => {
        const el = b.querySelector('.b-incline'); gsap.set(el, { transformPerspective: 900 })
        const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6 }), ry = gsap.quickTo(el, 'rotationY', { duration: 0.6 })
        const m = (e) => { if (e.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 20); rx(((e.clientY - r.top) / r.height - 0.5) * -16) }, f = () => { rx(0); ry(0) }
        b.addEventListener('pointermove', m); b.addEventListener('pointerleave', f)
        return () => { b.removeEventListener('pointermove', m); b.removeEventListener('pointerleave', f) }
      })
      return () => fins.forEach((f) => f())
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="coffrets" id="coffrets" ref={ref} aria-label="Nos coffrets">
      <header><Titre>Nos coffrets</Titre><h3>{COLLECTION}</h3></header>
      <ul>
        {COFFRETS.map((c) => (
          <li key={c.id}>
            <Boite c={c} />
            <h4>{c.nom}</h4>
            <p>{c.texte}</p>{c.prix && <b>{c.prix}</b>}
            <button type="button" className="plein" onClick={() => { ajouter(c.id, 1); setOk(c.id); setTimeout(() => setOk(''), 1400) }}>{ok === c.id ? 'Ajouté' : 'Ajouter au panier'}</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
