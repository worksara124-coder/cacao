import { CONTACT } from './data.js'

export const libelle = (commande) => (CONTACT.email || (commande && CONTACT.whatsapp) ? 'Envoyer' : 'Copier')

// Ouvre la messagerie du visiteur si un contact est renseigné, sinon copie le texte.
export async function envoyer(sujet, texte) {
  if (CONTACT.whatsapp && sujet.startsWith('Commande')) { open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener'); return 'WhatsApp est ouvert avec votre commande.' }
  if (CONTACT.email) { location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`; return 'Votre messagerie est ouverte, il reste à envoyer.' }
  try { await navigator.clipboard.writeText(texte); return 'Le texte est copié, vous pouvez le coller dans un message.' } catch { return texte }
}
