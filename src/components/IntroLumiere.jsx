import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { INTRO_COULEUR, img } from '../data.js'
import { LIE } from './Logo.jsx'

const DUREE = 5.7, SORTIE = 1.5 // secondes : animation, puis envol des lumières
const COULEURS = {
  bordeaux: { fond: ['#520613', '#42030f', '#2f020a', '#1c0105'], halo: ['#ffbe80', '#c97a3a', '#74401c', '#3c200e70', '#2a120700'], point: '#ffe6b8', blanc: '#fff6e2', etoile: '#fff3d6', contour: null, fil: '#ff9d63', filA: 0.34, poudre: 0.1, haloA: 0.5, haloR: 7.5, sol: 0.4, logo: '#ffe9cf', mot: '#f0c48a', mode: 'lighter' },
  creme: { fond: ['#feefde', '#fbebd9', '#f7e6d3', '#f2dfca'], halo: ['#c98311', '#dd9d2ce0', '#f0bd5f80', '#f7d69424', '#f7d69400'], point: '#a8630c', blanc: '#fffaf0', etoile: '#fffdf6', contour: '#a9640d', fil: '#8a4a1c', filA: 0.42, poudre: 0.2, haloA: 0.72, haloR: 6.5, sol: 0.3, logo: '#2e1a0c', mot: '#780018', mode: 'source-over' },
}
const K = COULEURS[INTRO_COULEUR] || COULEURS.bordeaux
const pi = Math.PI, tau = 2 * pi
const cl = (x) => Math.min(1, Math.max(0, x)), ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x))

function dessinateur(canvas) {
  const c = canvas.getContext('2d')
  let graine = 91
  const rand = () => (graine = (graine * 16807) % 2147483647) / 2147483647
  const poussiere = Array.from({ length: 180 }, () => [rand(), rand(), rand(), rand() * tau])
  const lumieres = Array.from({ length: 870 }, (_, i) => [i % 4, 1 - Math.sqrt(rand()), rand(), rand() * tau, rand() - 0.5, rand() - 0.5])
  const logoTrace = new Path2D(LIE)
  // « Chocolate », teinté à la couleur de l'intro
  let mot; const im = new Image(); im.onload = () => { const m = document.createElement('canvas'); m.width = im.naturalWidth; m.height = im.naturalHeight; const x = m.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = K.mot; x.fillRect(0, 0, m.width, m.height); mot = m }; im.src = img('hero/chocolate.webp')
  // halo dessiné une seule fois, puis recopié : beaucoup plus fluide
  const lueur = document.createElement('canvas'); lueur.width = lueur.height = 128
  { const x = lueur.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [0, 0.2, 0.48, 0.76, 1].forEach((p, i) => g.addColorStop(p, K.halo[i])); x.fillStyle = g; x.fillRect(0, 0, 128, 128) }
  const halo = (x, y, r, ry, a) => { if (a < 0.002) return; c.globalAlpha = cl(a); c.drawImage(lueur, x - r, y - ry, 2 * r, 2 * ry) }
  const point = (x, y, r, a, teinte = K.point) => { c.globalAlpha = cl(a); c.fillStyle = teinte; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, tau); c.fill() }
  const etoile = (x, y, r, a) => {
    if (a < 0.002) return
    c.globalAlpha = cl(a); c.fillStyle = K.etoile; c.strokeStyle = K.contour || K.etoile; c.lineWidth = Math.max(r * 0.028, 0.0008); c.lineJoin = 'miter'; c.beginPath()
    for (let i = 0; i < 16; i++) { const an = (i * pi) / 8, l = r * (i % 2 ? 0.13 : i % 4 ? 0.53 : 1); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l) }
    c.closePath(); c.fill(); if (K.contour) c.stroke()
  }

  return (temps) => {
    const w = canvas.width, h = canvas.height, s = Math.min(h * 0.46, w * 0.69), base = h * 0.91, mid = w / 2
    const t = temps, e = cl((temps - DUREE) / SORTIE), vol = e * e * (1.6 + e), reste = 1 - ease((e - 0.25) / 0.75)
    const u = 1 - (1 - cl((t - 0.12) / 3.13)) ** 1.42, allume = ease((t - 3.04) / 0.42), logo = ease((t - 3.35) / 0.95)
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h)
    const fond = c.createRadialGradient(mid, 0.65 * h, 0, mid, 0.56 * h, Math.max(h * 0.85, w * 0.67))
    ;[0, 0.45, 0.78, 1].forEach((p, i) => fond.addColorStop(p, K.fond[i]))
    c.globalAlpha = 1 - ease((e - 0.18) / 0.62); c.fillStyle = fond; c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = K.mode

    for (const [x, y, k, f] of poussiere) point(w * x + s * 0.01 * Math.sin(t + f), ((y + 1 - t * 0.003 * (1 + k)) % 1) * h, s * (0.00045 + 0.001 * k), K.poudre * (1 + 0.6 * Math.sin(t + f)) * reste)
    c.save(); c.translate(mid, base); c.scale(s, s)
    const sol = 1 - ease(e * 2)
    halo(0, 0.008, 0.6, 0.075, K.sol * 0.75 * ease(t) * sol); halo(0, 0.009, 0.42, 0.021, K.sol * ease(t) * sol); halo(0, -0.36, 0.6, 0.66, 0.1 * ease(t) * sol)
    const place = (j, v) => {
      const an = (v * [8.3, -6.7, 9.6, -8.8][j] + j * 0.266) * tau + t * 0.19 + e * e * 1.4, r = (1 - v) * (0.422 + 0.009 * Math.sin(37 * v + j)), z = r * Math.sin(an)
      return [Math.cos(an) * r, -v * 0.937 - z * 0.082 + 0.009 * Math.sin(an * 2 + j) * (1 - v), z]
    }
    if (sol > 0.01) for (let j = 0; j < 4; j++) {
      c.beginPath(); for (let i = 0; i <= Math.ceil(750 * u); i++) c.lineTo(...place(j, Math.min(u, i / 750)))
      c.lineWidth = 0.00115; c.strokeStyle = K.fil; c.globalAlpha = K.filA * ease(t * 3) * sol; c.stroke()
    }
    for (const [j, v, k, f, dx, dy] of lumieres) {
      if (v >= u) continue
      let [x, y, z] = place(j, v); x += dx * 0.019; y += dy * 0.021
      // envol : chaque lumière part vers l'extérieur et vers le spectateur
      const pousse = vol * (0.5 + k * 1.3); x += (x * 1.9 + dx * 1.5) * pousse; y += ((y + 0.5) * 1.5 + dy * 1.3) * pousse
      const a = cl((u - v) * 80) * (0.71 + z * 0.54) * (0.74 + 0.26 * Math.sin(t * (2 + k) + f)) * reste, r = (0.0011 + 0.0047 * k ** 4) * (0.98 + z * 0.37) * (1 + pousse * 1.6)
      if (k > 0.54) halo(x, y, r * K.haloR, r * K.haloR, a * K.haloA * (1 - e))
      point(x, y, r, a * 1.7)
      if (k > 0.85) { etoile(x, y, r * 2.1, a * 0.55); point(x, y, r * 0.68, a * 1.6, K.blanc) }
    }
    const [x, y] = place(0, u), a = ease(t * 4) * (1 - allume); halo(x, y, 0.084, 0.084, a); etoile(x, y, 0.032, a)
    const eclat = Math.exp(-((e - 0.12) ** 2) / 0.006) * (e > 0 ? 1.3 : 0), b = allume * (1 + 0.23 * Math.sin(3 * t) + 0.75 * Math.exp(-((t - 3.46) ** 2) / 0.05) + eclat)
    halo(0, -1, 0.135 * (1 + eclat), 0.135 * (1 + eclat), 0.62 * b * reste); etoile(0, -1, 0.088 * b, allume * reste); point(0, -1, 0.0075, allume * reste)
    c.restore()

    const ech = (Math.min(w * 0.5, h * 0.385) / 180) * (1 + e * 0.12)
    c.save(); c.globalCompositeOperation = 'source-over'; c.translate(mid, (base - s * 1.04) * 0.52 - 21 * ech + s * 0.028 * (1 - logo)); c.scale(ech, ech); c.translate(-92, -23)
    c.globalAlpha = logo * (1 - ease(e * 1.7)); c.lineWidth = 1.6; c.lineJoin = 'miter'; c.strokeStyle = K.logo; c.stroke(logoTrace)
    // il s'écrit de gauche à droite, juste après le logo
    const ecrit = ease((t - 3.95) / 0.95)
    if (mot && ecrit > 0) { c.beginPath(); c.rect(24, 44, 130 * ecrit, 60); c.clip(); c.drawImage(mot, 25, 51, 128, (128 * mot.height) / mot.width) }
    c.restore()
  }
}

export default function IntroLumiere({ fermer }) {
  const ref = useRef(), passer = useRef(() => {})
  useEffect(() => {
    const canvas = ref.current, dessine = dessinateur(canvas), racine = document.documentElement
    let t = 0, avant, id, devoile = false
    const taille = () => { const d = Math.min(devicePixelRatio, 1.75); canvas.width = innerWidth * d; canvas.height = innerHeight * d; dessine(t) }
    // l'accueil démarre quand les lumières s'envolent
    const devoiler = () => { if (devoile) return; devoile = true; gsap.ticker.lagSmoothing(0); racine.classList.remove('intro-active'); dispatchEvent(new Event('intro-finie')) }
    const boucle = (n) => {
      t += Math.min(0.3, (n - (avant ?? n)) / 1000); avant = n; dessine(t)
      if (t >= DUREE + 0.12) devoiler()
      if (t < DUREE + SORTIE) id = requestAnimationFrame(boucle)
      else { gsap.ticker.lagSmoothing(500, 33); fermer() }
    }
    passer.current = () => { if (t < DUREE) t = DUREE }
    const saut = (e) => { if (e.type !== 'keydown' || ['Escape', 'Enter', ' '].includes(e.key)) passer.current() }
    const options = { passive: true }
    addEventListener('resize', taille); addEventListener('keydown', saut); addEventListener('wheel', saut, options); addEventListener('touchmove', saut, options)
    taille(); id = requestAnimationFrame(boucle)
    if (window.__TEST) window.__intro = { aller: (v) => { cancelAnimationFrame(id); t = v; dessine(t); if (t >= DUREE + 0.12) devoiler() }, jouer: () => { avant = undefined; id = requestAnimationFrame(boucle) } }
    return () => { cancelAnimationFrame(id); removeEventListener('resize', taille); removeEventListener('keydown', saut); removeEventListener('wheel', saut); removeEventListener('touchmove', saut) }
  }, []) // eslint-disable-line
  return (
    <div className={`intro lumiere ${INTRO_COULEUR}`} role="dialog" aria-label="Introduction CACAO">
      <canvas ref={ref} aria-hidden="true" />
      <button type="button" className="i-passer" onClick={() => passer.current()}>Passer</button>
    </div>
  )
}
