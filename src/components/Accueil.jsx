import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { img, ANNEE, PRODUITS } from '../data.js'
import Toile from './Toile.jsx'
import Or from './Or.jsx'
import Carrousel from './Carrousel.jsx'
import Paquet from './Paquet.jsx'
import Carte from './Carte.jsx'
import Titre from './Titre.jsx'

gsap.registerPlugin(ScrollTrigger)

const truffes = () => import('../scene/Truffes.js'), coffret = () => import('../scene/Coffret.js'), ronde = () => import('../scene/Ronde.js'), coulee = () => import('../scene/Coulee.js')

export default function Accueil({ changer, carte, changerCarte }) {
  const root = useRef()
  const [devant, setDevant] = useState(0)
  const [ouvert, setOuvert] = useState(0)
  const [ajout, setAjout] = useState('')
  const vedette = PRODUITS[devant] || PRODUITS[0]
  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Le titre s'écrit pendant que les truffes tombent
      const titre = gsap.timeline({ delay: 0.15 })
        .fromTo('.h-choco', { clipPath: 'inset(-5% 100% -5% 0%)' }, { clipPath: 'inset(-5% -2% -5% 0%)', duration: 1.25, ease: 'power2.inOut' }, 0)
        .from('.h-truf', { y: 34, autoAlpha: 0, duration: 0.9, ease: 'power3.out' }, 0.75)
        .fromTo('.h-sous img', { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% -2% -10% 0%)', duration: 0.8, stagger: 0.55, ease: 'power1.inOut' }, 1.5)
        .from('.hero .pilule', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 2.3)
      const go = () => titre.play()
      if (document.documentElement.classList.contains('intro-active')) { titre.pause(); addEventListener('intro-finie', go, { once: true }) }
      gsap.to('.hero h1', { yPercent: -34, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      // Bandeaux : la photo glisse derrière son cadre
      gsap.utils.toArray('.bandeau img').forEach((el) => gsap.fromTo(el, { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }))
      return () => removeEventListener('intro-finie', go)
    })
    return () => mm.revert()
  }, [])

  return (
    <div ref={root}>
      <section className="hero" aria-label="Accueil">
        <Or n={26} />
        <div className="h-bloc">
          <h1 aria-label="Chocolate Truffles, CACAO">
            <img className="h-choco" src={img('hero/chocolate.webp')} alt="" />
            <img className="h-truf" src={img('hero/truffles.webp')} alt="" />
          </h1>
          <div className="h-art"><img className="fixe" src={img('hero/truffes.webp')} alt="Deux truffes au chocolat, des éclats et du chocolat fondu" /></div>
          <p className="h-sous" aria-label="Premium Chocolate"><img src={img('hero/premium.webp')} alt="" /><img src={img('hero/chocolate2.webp')} alt="" /></p>
          <a className="pilule" href="#boutique">Découvrir la collection <svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true"><path d="M1 10h29M22 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
        </div>
        <Toile charger={truffes} mesure="sortie" />
      </section>

      <Carrousel />

      <Paquet />

      <Carte carte={carte} changerCarte={changerCarte} />

      <section className="etui" aria-label="Le coffret">
        <div className="colle">
          <Toile charger={coffret} mesure="entree" annoncer={setOuvert} />
          <div className="bloc">
            <div className={`texte etape ${ouvert ? '' : 'vue'}`}>
              <Titre>Célébrer la|nouvelle année</Titre>
              <h3>Le coffret de huit pralines</h3>
              <hr />
              <p>Une boîte crème, un ruban brun et huit pralines à l'intérieur. Le coffret est prêt à offrir, avec une carte pour vos vœux.</p>
              <a className="suite" href="#boutique">Tout voir &gt;</a>
            </div>
            <div className={`texte etape ${ouvert ? 'vue' : ''}`}>
              <Titre>Huit pralines|à découvrir</Titre>
              <h3>Noir, rocher, caramel, truffe</h3>
              <hr />
              <p>Le couvercle se lève sur un plateau doré. Chaque praline attend dans sa caissette, et aucune ne ressemble à sa voisine.</p>
              <a className="suite" href="#boutique">Choisir mes pralines &gt;</a>
            </div>
            <div className="boite">
              <img className="fixe" src={img('05-coffret/coffret-ferme.webp')} alt="Coffret CACAO crème, noué d'un ruban brun" />
              <span className="pastille">Édition<b>{ANNEE}</b></span>
            </div>
          </div>
        </div>
      </section>

      <section className="ronde" aria-label="Les pralines">
        <div className="colle">
          <img className="fixe" src={img(vedette.image)} alt="" loading="lazy" />
          <Toile charger={ronde} mesure="tour" annoncer={setDevant} />
          <div className="vedette" key={vedette.id}>
            <Titre>{vedette.nom}</Titre>
          </div>
          <div className="v-achat">
          <p key={vedette.id}>{vedette.texte}</p>
          <button type="button" className="cadre" onClick={() => { changer(vedette.id, 1); setAjout(vedette.nom) }}>Ajouter au panier</button>
          <p className="etat" role="status">{ajout && `${ajout} : ajouté au panier.`}</p>
          </div>
        </div>
      </section>

      <section className="bandeau citation" aria-label="Nos vœux">
        <img className="fixe" src={img('scenes/03-Vague.webp')} alt="" loading="lazy" />
        <Toile charger={coulee} mesure="tour" />
        <Or n={46} />
        <Titre as="p">Minuit,|un vœu, une praline.</Titre>
      </section>
    </div>
  )
}
