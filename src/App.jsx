import { useEffect, useRef, useState } from 'react'
import Accueil from './components/Accueil.jsx'
import Boutique from './components/Boutique.jsx'
import { Contact, Pied } from './components/Contact.jsx'
import { Reseau, Sac } from './components/Icones.jsx'
import Intro from './components/Intro.jsx'
import Logo from './components/Logo.jsx'
import Panier from './components/Panier.jsx'
import { allerA, hautDe } from './lisse.js'
import { RESEAUX, img } from './data.js'

const lire = () => { try { return JSON.parse(localStorage.getItem('cacao-panier')) || {} } catch { return {} } }
const lireCarte = () => { try { return JSON.parse(localStorage.getItem('cacao-carte')) } catch { return null } }
const LIENS = [['accueil', 'Accueil'], ['boutique', 'Boutique'], ['contact', 'Contact']]

const section = () => { const h = location.hash.slice(1); return !h || h === 'panier' ? 'accueil' : h }

export default function App() {
  const [ancre, setAncre] = useState(section)
  const [ouvert, setOuvert] = useState(false)
  const ici = useRef(ancre)
  const [intro] = useState(() => document.documentElement.classList.contains('intro-active'))
  const [panier, setPanier] = useState(lire)
  const [carte, setCarte] = useState(lireCarte)
  const boutique = ancre === 'boutique' || ancre === 'coffrets'

  useEffect(() => {
    // tout lien vers #panier ouvre la fenêtre sans quitter la page
    const f = () => {
      if (location.hash === '#panier') {
        history.replaceState(null, '', `#${ici.current}`)
        if (document.documentElement.classList.contains('intro-active')) addEventListener('intro-finie', () => setOuvert(true), { once: true }); else setOuvert(true)
      } else { ici.current = section(); setAncre(ici.current) }
    }
    f(); addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  // place la page sur la bonne section, une fois celle-ci affichée
  useEffect(() => {
    const cible = ['accueil', 'boutique'].includes(ancre) ? null : document.getElementById(ancre)
    const id = requestAnimationFrame(() => allerA(cible ? hautDe(cible) : 0, true))
    return () => cancelAnimationFrame(id)
  }, [ancre])
  useEffect(() => { try { localStorage.setItem('cacao-panier', JSON.stringify(panier)) } catch { /* stockage indisponible */ } }, [panier])

  useEffect(() => { try { localStorage.setItem('cacao-carte', JSON.stringify(carte)) } catch { /* stockage indisponible */ } }, [carte])

  const changer = (id, n) => setPanier((p) => ({ ...p, [id]: Math.max(0, (p[id] || 0) + n) }))
  const ajouter = (id, n) => { changer(id, n); setOuvert(true) }
  const total = Object.values(panier).reduce((a, b) => a + b, 0)
  // un second clic sur le même lien ramène aussi à la section
  const aller = (id) => () => { if (id === ancre) { const e = document.getElementById(id); allerA(id !== 'accueil' && id !== 'boutique' && e ? hautDe(e) : 0) } }

  return (
    <>
      {intro && <Intro />}
      <header className="barre">
        <a className="marque" href="#accueil" onClick={aller('accueil')}><Logo titre="CACAO, accueil" /></a>
        <nav aria-label="Principale">
          {LIENS.map(([id, nom]) => <a key={id} href={`#${id}`} onClick={aller(id)} aria-current={(id === ancre || (id === 'boutique' && boutique)) ? 'page' : undefined}>{nom}</a>)}
        </nav>
        <div className="droite">
          {Object.entries(RESEAUX).map(([nom, lien]) => lien && <a key={nom} className="reseau" href={lien} aria-label={nom} target="_blank" rel="noopener noreferrer"><Reseau nom={nom} /></a>)}
          <a href="#panier" aria-haspopup="dialog" aria-label={`Panier, ${total} article${total > 1 ? 's' : ''}`}><span className="sac" key={total}><Sac n={total} /></span></a>
        </div>
      </header>
      <div className="decor" aria-hidden="true">
        <div className="c-branche gauche"><img src={img('scenes/branche-gauche-t.webp')} alt="" /></div>
        <div className="c-branche droite"><img src={img('scenes/branche-droite-t.webp')} alt="" /></div>
      </div>
      <main>{boutique ? <Boutique changer={ajouter} /> : <Accueil changer={ajouter} carte={carte} changerCarte={setCarte} />}</main>
      <Contact />
      <Pied />
      <Panier ouvert={ouvert} fermer={() => setOuvert(false)} panier={panier} changer={changer} carte={carte} changerCarte={setCarte} />
    </>
  )
}
