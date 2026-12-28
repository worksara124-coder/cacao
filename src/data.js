// Tous les réglages modifiables du site sont ici.

// window.__IMG n'existe que dans l'aperçu en un seul fichier.
export const img = (p) => window.__IMG?.[p] ?? `${import.meta.env.BASE_URL}images/${p}`

// Animation d'ouverture : 'lumiere' (spirales dorées), 'chocolat' (vague et praline) ou false (aucune).
export const INTRO = 'lumiere'
// Couleur de l'intro lumière : 'bordeaux' ou 'creme'.
export const INTRO_COULEUR = 'creme'

// Année fêtée sur l'accueil et sur le coffret.
export const ANNEE = 2027

// Coordonnées : une ligne vide ne s'affiche pas sur le site.
export const CONTACT = {
  email: '', // reçoit le formulaire et les commandes
  telephone: '',
  adresse: '',
  horaires: '',
  whatsapp: '', // numéro complet sans + ni espaces : 2126XXXXXXXX
}
// Un réseau sans lien n'affiche pas son icône.
export const RESEAUX = { facebook: '', instagram: '', youtube: '', pinterest: '' }

// prix : laissez '' tant qu'il n'est pas décidé, ou écrivez par exemple '12 MAD'.
export const PRODUITS = [
  { id: 'noir-or', nom: 'Noir & or', image: '04-pralines/noir-or.webp', texte: "Chocolat noir et feuille d'or", prix: '' },
  { id: 'noisette', nom: 'Rocher noisette', image: '04-pralines/noisette.webp', texte: 'Éclats de noisettes caramélisées', prix: '' },
  { id: 'caramel', nom: 'Caramel coulant', image: '04-pralines/caramel.webp', texte: 'Coque fine, cœur de caramel', prix: '' },
  { id: 'truffe-orange', nom: 'Truffe orange', image: '04-pralines/truffe-orange.webp', texte: "Cacao et zeste d'orange confite", prix: '' },
  { id: 'coffret', nom: 'Coffret de huit', image: '05-coffret/coffret-ferme.webp', texte: "L'assortiment, noué d'un ruban", prix: '' },
]

// Carrousel de l'accueil (2e section), dans l'ordre des points.
export const TRUFFES = [
  { image: 'c-fondant', nom: 'Cœur fondant', type: 'Truffe au chocolat noir', note: 'Ganache intense et cœur coulant' },
  { image: 'c-rose', nom: 'Rose gourmand', type: 'Truffe à la coque rose', note: 'Coque satinée et filets de chocolat' },
  { image: 'c-pistache', nom: 'Pistache coulante', type: 'Truffe à la pistache', note: 'Éclats de pistache et cœur crémeux' },
  { image: 'c-caramel', nom: 'Caramel salé', type: 'Truffe au chocolat au lait', note: 'Caramel coulant et pointe de sel' },
  { image: 'c-rocher', nom: 'Rocher croquant', type: 'Truffe aux éclats grillés', note: 'Chocolat au lait et filets de chocolat noir' },
  { image: 'c-ivoire', nom: 'Blanc ivoire', type: 'Truffe au chocolat blanc', note: 'Coque blanche et filets rouges' },
]

// Section « Nos coffrets ». COLLECTION est la petite ligne sous le titre.
export const COLLECTION = "Collection de fin d'année"
export const COFFRETS = [
  { id: 'noir-intense', nom: 'Noir intense', image: 'coffrets/noir-intense.webp', texte: "Chocolat noir et feuille d'or", prix: '' },
  { id: 'praline-dore', nom: 'Praliné doré', image: 'coffrets/praline-dore.webp', texte: 'Praliné et éclats de noisettes', prix: '' },
  { id: 'jardin-hiver', nom: "Jardin d'hiver", image: 'coffrets/jardin-hiver.webp', texte: 'Notes vertes et fruits rouges', prix: '' },
]
