import { useState } from 'react'
import { CONTACT } from '../data.js'
import Logo from './Logo.jsx'
import { envoyer, libelle } from '../envoi.js'
import Titre from './Titre.jsx'

export function Contact() {
  const [etat, setEtat] = useState('')
  const soumettre = async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    setEtat(await envoyer(f.sujet || 'Message depuis le site CACAO', `${f.message}\n\n${f.nom}\n${f.email}`))
  }
  const lignes = [[CONTACT.telephone && `Tél. ${CONTACT.telephone}`, CONTACT.email].filter(Boolean).join(' / '), CONTACT.adresse, CONTACT.horaires].filter(Boolean)
  return (
    <section className="contact" id="contact">
      <Titre>Contact</Titre><hr />
      <p className="infos">{lignes.length ? lignes.map((l) => <span key={l}>{l}</span>) : <span>Une question, une commande ? Écrivez-nous.</span>}</p>
      <form onSubmit={soumettre}>
        <input name="nom" aria-label="Nom" placeholder="Nom" autoComplete="name" required />
        <input name="email" type="email" aria-label="E-mail" placeholder="E-mail" autoComplete="email" required />
        <input name="sujet" aria-label="Sujet" placeholder="Sujet" />
        <textarea name="message" aria-label="Message" placeholder="Message" required />
        <button className="envoi">{libelle()}</button>
      </form>
      <p className="etat" role="status">{etat}</p>
    </section>
  )
}

export function Pied() {
  const [etat, setEtat] = useState('')
  const inscrire = async (e) => {
    e.preventDefault()
    if (!CONTACT.email) { setEtat('Les inscriptions ouvriront bientôt.'); return }
    const mail = new FormData(e.currentTarget).get('email')
    setEtat(await envoyer('Inscription à la lettre CACAO', `Je souhaite recevoir la lettre CACAO : ${mail}`))
  }
  return (
    <footer>
      <Logo />
      <p>Recevoir notre lettre</p>
      <form onSubmit={inscrire}>
        <input name="email" type="email" aria-label="Votre e-mail" placeholder="Votre e-mail" autoComplete="email" required />
        <button>S'inscrire</button>
      </form>
      <p className="etat" role="status">{etat}</p>
      <nav aria-label="Pied de page"><a href="#accueil">Accueil</a><a href="#boutique">Boutique</a><a href="#contact">Contact</a></nav>
    </footer>
  )
}
