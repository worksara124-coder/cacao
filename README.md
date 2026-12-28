# CACAO · Chocolat artisanal

Site 3D de fin d'année pour une marque de chocolat : React, Vite, Three.js, GSAP et Lenis.

## Lancer le site

Node.js 20.19+ ou 22.12+ est nécessaire.

```
npm install
npm run dev
```

Sous Windows, un double-clic sur `LANCER-LE-SITE.bat` fait la même chose.

## Mettre en ligne

`npm run build` fabrique le dossier `dist`, à envoyer sur l'hébergement.

## Où modifier

| Fichier | Contenu |
| --- | --- |
| `src/data.js` | année, coordonnées, WhatsApp, réseaux, produits, prix |
| `src/styles.css` | couleurs, polices, mise en page |
| `src/components/Accueil.jsx` | textes de l'accueil |
| `src/components/Boutique.jsx` | boutique |
| `src/components/Panier.jsx` | panier en popup |
| `src/scene/` | scènes 3D |
