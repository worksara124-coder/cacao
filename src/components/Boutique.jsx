import { useState } from 'react'
import { PRODUITS, img } from '../data.js'
import Coffrets from './Coffrets.jsx'
import Titre from './Titre.jsx'

function Ajouter({ clic }) {
  const [ok, setOk] = useState(0)
  return <button type="button" className="plein" onClick={() => { clic(); setOk((n) => n + 1); setTimeout(() => setOk((n) => n - 1), 1400) }}>{ok > 0 ? 'Ajouté' : 'Ajouter au panier'}</button>
}

export default function Boutique({ changer }) {
  const coffret = PRODUITS.find((p) => p.id === 'coffret'), pralines = PRODUITS.filter((p) => p.id !== 'coffret')
  // l'image suit la souris
  const incliner = (e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 34}deg`); e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -26}deg`) }
  const poser = (e) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry') }
  return (
    <div className="boutique">
      <header><Titre as="h1">La boutique</Titre><h3>Pralines et coffrets de fin d'année</h3><hr /></header>
      {coffret && (
        <section className="phare">
          <img src={img('scenes/08-Maison.webp')} alt="Le coffret ouvert sur ses huit pralines" />
          <div className="texte">
            <Titre>{coffret.nom}</Titre><h3>{coffret.texte}</h3><hr />
            <p>Huit pralines dans un plateau doré, une boîte crème et son ruban brun.</p>
            {coffret.prix && <b>{coffret.prix}</b>}
            <Ajouter clic={() => changer(coffret.id, 1)} />
          </div>
        </section>
      )}
      <ul className="produits">
        {pralines.map((p) => (
          <li key={p.id} onPointerMove={incliner} onPointerLeave={poser}>
            <div className="socle"><img src={img(p.image)} alt="" width="627" height="627" /></div>
            <Titre>{p.nom}</Titre>
            <p>{p.texte}</p>
            {p.prix && <b>{p.prix}</b>}
            <Ajouter clic={() => changer(p.id, 1)} />
          </li>
        ))}
      </ul>
      <Coffrets ajouter={changer} />
    </div>
  )
}
