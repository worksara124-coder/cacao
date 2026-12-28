import { useEffect, useRef, useState } from 'react'
import { PRODUITS, COFFRETS, img } from '../data.js'
import { envoyer, libelle } from '../envoi.js'
import { allerA, figer, hautDe } from '../lisse.js'
import Titre from './Titre.jsx'

// Panier en fenêtre, par-dessus la page. Il se ferme avec la croix, la touche Échap ou un clic à côté.
export default function Panier({ ouvert, fermer, panier, changer, carte, changerCarte }) {
  const ref = useRef()
  const [etat, setEtat] = useState('')
  const [fois, setFois] = useState(0)
  useEffect(() => {
    const d = ref.current
    if (ouvert && !d.open) { setEtat(''); setFois((n) => n + 1); d.showModal() }
    if (!ouvert && d.open) d.close()
    figer(ouvert)
  }, [ouvert])

  // la molette fait défiler la liste, jamais la page derrière
  useEffect(() => {
    const d = ref.current, f = (e) => { const l = d.querySelector('.p-liste'); if (!l?.contains(e.target) || l.scrollHeight <= l.clientHeight) e.preventDefault() }
    d.addEventListener('wheel', f, { passive: false }); return () => d.removeEventListener('wheel', f)
  }, [])

  const lignes = [...PRODUITS, ...COFFRETS].filter((p) => panier[p.id])
  const total = lignes.reduce((n, p) => n + panier[p.id], 0)
  const plus = (id, n) => { changer(id, n); setEtat('') }
  const commander = async () => setEtat(await envoyer('Commande CACAO', ['Ma commande CACAO', ...lignes.map((p) => `${panier[p.id]} × ${p.nom}`), ...(carte ? ['\nCarte à joindre', carte.pour && `Pour : ${carte.pour}`, carte.message, carte.de && `De la part de : ${carte.de}`].filter(Boolean) : [])].join('\n')))
  const versCarte = () => { fermer(); const e = document.getElementById('carte'); if (e && location.hash === '#carte') setTimeout(() => allerA(hautDe(e)), 60) }

  return (
    <dialog className="panier" ref={ref} aria-label="Votre panier" data-lenis-prevent onClose={fermer} onClick={(e) => { if (e.target === ref.current) fermer() }}>
      <div className="p-cadre">
        <button type="button" className="p-fermer" aria-label="Fermer le panier" onClick={fermer}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></button>
        <header><Titre key={fois}>Votre panier</Titre>{total > 0 && <h3>{total} article{total > 1 ? 's' : ''}</h3>}</header>
        {total === 0 ? (
          <div className="p-vide"><p>Il est encore vide.</p><a className="pilule" href="#boutique" onClick={fermer}>Voir la boutique</a></div>
        ) : (
          <>
            <div className="p-liste" tabIndex={-1}>
              <ul>
                {lignes.map((p) => (
                  <li key={p.id}>
                    <img src={img(p.image)} alt="" />
                    <div><b>{p.nom}</b><p>{p.texte}</p>{p.prix && <p>{p.prix}</p>}</div>
                    <div className="p-nombre">
                      <button type="button" aria-label={`Retirer un ${p.nom}`} onClick={() => plus(p.id, -1)}>−</button>
                      <span>{panier[p.id]}</span>
                      <button type="button" aria-label={`Ajouter un ${p.nom}`} onClick={() => plus(p.id, 1)}>+</button>
                    </div>
                  </li>
                ))}
              </ul>
              {carte ? (
                <div className="p-carte">
                  <b>Votre carte</b>
                  {carte.pour && <p>Pour {carte.pour}</p>}<p>{carte.message}</p>{carte.de && <p>De la part de {carte.de}</p>}
                  <p><a href="#carte" onClick={versCarte}>Modifier</a><button type="button" onClick={() => changerCarte(null)}>Retirer</button></p>
                </div>
              ) : <p className="p-carte"><a href="#carte" onClick={versCarte}>Ajouter une carte avec un mot</a></p>}
            </div>
            <div className="p-pied">
              <button type="button" className="pilule" onClick={commander}>{libelle(true)} ma commande</button>
              <button type="button" className="p-suite" onClick={fermer}>Continuer mes achats</button>
              <p className="etat" role="status">{etat}</p>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
