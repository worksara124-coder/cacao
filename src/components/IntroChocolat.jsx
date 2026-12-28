import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { img } from '../data.js'
import { TRACE } from './Logo.jsx'

const RACINE = document.documentElement
// Prévient l'accueil que l'intro est terminée (les pralines attendent ce signal pour tomber).
const finir = () => { gsap.ticker.lagSmoothing(0); RACINE.classList.remove('intro-active'); dispatchEvent(new Event('intro-finie')) }

export default function IntroChocolat({ fermer }) {
  const ref = useRef()
  useEffect(() => {
    let mort = false, tl
    const q = gsap.utils.selector(ref), images = [...ref.current.querySelectorAll('img')]
    const partir = () => {
      if (mort) return
      const g = (s) => q(s), lettres = g('.lettre')
      lettres.forEach((l) => { const n = l.getTotalLength(); gsap.set(l, { strokeDasharray: `${n} ${n + 20}`, strokeDashoffset: n + 4, autoAlpha: 1 }) })
      gsap.set(ref.current, { autoAlpha: 1 })
      tl = gsap.timeline({ onComplete: () => { gsap.ticker.lagSmoothing(500, 33); fermer() } })
        .from(g('.i-fond'), { scale: 1.16, duration: 5, ease: 'power1.out' }, 0)
        .from(g('.i-vague'), { yPercent: 78, duration: 1.7, ease: 'power3.out' }, 0.1)
        // la praline tombe, s'enfonce un peu, rebondit
        .from(g('.i-praline'), { yPercent: -82, rotation: -16, duration: 0.95, ease: 'power2.in' }, 0.95)
        .fromTo(g('.i-praline'), { scaleY: 1, scaleX: 1 }, { scaleY: 0.86, scaleX: 1.06, duration: 0.11, ease: 'power2.out' }, 1.9)
        .to(g('.i-praline'), { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1, 0.38)' }, 2.01)
        .from(g('.i-reflet'), { autoAlpha: 0, duration: 0.3 }, 1.82)
        .to(g('.i-onde'), { keyframes: { y: [0, 9, -4, 0] }, duration: 0.95, ease: 'sine.inOut' }, 1.9)
        .fromTo(g('.i-eclat'), { autoAlpha: 0, scale: 0.3, x: 0, y: 0 }, { autoAlpha: 1, scale: 1, duration: 0.12, stagger: 0.008 }, 1.9)
        .to(g('.i-eclat'), { x: (i) => Math.cos(i * 2.399) * (90 + (i % 5) * 46), y: (i) => -60 - Math.abs(Math.sin(i * 1.7)) * 190, rotation: (i) => i * 97, duration: 0.85, ease: 'power2.out' }, 1.9)
        .to(g('.i-eclat'), { y: '+=230', autoAlpha: 0, duration: 0.95, ease: 'power1.in' }, 2.6)
        .to(lettres, { strokeDashoffset: 0, duration: 1.05, stagger: 0.12, ease: 'power2.inOut' }, 2.15)
        .fromTo(g('.i-lueur'), { xPercent: -130 }, { xPercent: 130, duration: 1.5, ease: 'power1.inOut' }, 2.7)
        .to(g('.i-sous'), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 3.15)
        // sortie : le chocolat monte, recouvre l'écran, puis dévoile le site
        .addLabel('sortie', 4.35)
        .to(g('.i-onde'), { y: () => -innerHeight * 1.02, duration: 1.05, ease: 'power3.in' }, 'sortie')
        .to(g('.i-fond'), { yPercent: -10, duration: 1.05, ease: 'power2.in' }, 'sortie')
        .to(g('.i-logo'), { y: -innerHeight * 0.24, autoAlpha: 0, duration: 0.75, ease: 'power2.in' }, 'sortie+=0.15')
        .set(g('.i-scene'), { autoAlpha: 0 }, 'sortie+=1.05').set(g('.i-rideau'), { autoAlpha: 1 }, 'sortie+=1.05')
        .call(finir, null, 'sortie+=1.1')
        .to(g('.i-rideau'), { yPercent: -124, duration: 1.15, ease: 'power3.inOut' }, 'sortie+=1.1')
      ref.current.tl = tl
    }
    if (!RACINE.classList.contains('intro-active')) return
    // au plus tard après 4 s, l'intro laisse la place au site
    const secours = setTimeout(() => { if (!tl) { mort = true; finir(); fermer() } }, 4000)
    Promise.all(images.map((i) => i.decode())).then(() => { clearTimeout(secours); partir() }, () => { clearTimeout(secours); if (!mort) { finir(); fermer() } })
    const passer = (e) => {
      if (e.type === 'keydown' && !['Escape', 'Enter', ' '].includes(e.key)) return
      if (tl && tl.time() < tl.labels.sortie) tl.play('sortie')
    }
    addEventListener('keydown', passer); addEventListener('wheel', passer, { passive: true }); addEventListener('touchmove', passer, { passive: true })
    ref.current.passer = passer
    return () => { mort = true; clearTimeout(secours); tl?.kill(); removeEventListener('keydown', passer); removeEventListener('wheel', passer); removeEventListener('touchmove', passer) }
  }, [])

  return (
    <div className="intro" ref={ref} role="dialog" aria-label="Introduction CACAO">
      <div className="i-scene">
        <div className="i-cadre">
          <img className="i-fond" src={img('intro/fond.webp')} alt="" />
          <div className="i-onde">
            <div className="i-vague">
              <img src={img('intro/vague.webp')} alt="" />
              <img className="i-reflet" src={img('intro/reflet.webp')} alt="" />
              <span className="i-lueur" style={{ WebkitMaskImage: `url("${img('intro/vague.webp')}")`, maskImage: `url("${img('intro/vague.webp')}")` }}><i /></span>
            </div>
            <img className="i-praline" src={img('intro/praline.webp')} alt="" />
            {Array.from({ length: 22 }, (_, i) => <span key={i} className="i-eclat" />)}
          </div>
          <svg className="i-logo" viewBox="0 0 1672 941" aria-label="CACAO">
            <g>
              <g transform="translate(585 651)" fill="none" stroke="#fff" strokeWidth="8">{TRACE.map((d, i) => <path key={i} className="lettre" d={d} />)}</g>
              <text className="i-sous" x="838" y="802" textAnchor="middle">Bonne année</text>
            </g>
          </svg>
        </div>
      </div>
      <div className="i-rideau"><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V3C82 2 72 15 50 13S18 6 0 18Z" /></svg></div>
      <button type="button" className="i-passer" onClick={(e) => ref.current.passer(e)}>Passer</button>
    </div>
  )
}
