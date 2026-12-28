import { THREE } from './kit.js'

// Certains navigateurs n'ont pas WebGL (accélération graphique coupée). Les scènes gardent alors
// les mêmes mouvements, mais chaque objet est une photo placée en perspective par le CSS.
let gl = null
export const sansWebGL = () => {
  if (gl === null) { try { const c = document.createElement('canvas').getContext('webgl2'); gl = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext() } catch { gl = false } }
  return !gl
}

// Une face : { w, h } en unités de la scène, puis src (photo) ou fond (CSS).
export const face = (w, h, o = {}) => { const m = new THREE.Object3D(); m.userData.plat = { w, h, ...o }; return m }

const M = new THREE.Matrix4(), PV = new THREE.Matrix4(), N = new THREE.Vector3(), LUM = new THREE.Vector3(-0.4, 0.55, 0.85).normalize()

const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

export class Plat {
  constructor(canvas) { this.boite = document.createElement('div'); this.boite.className = 'toile plat'; this.boite.setAttribute('aria-hidden', 'true'); canvas.after(this.boite); this.vus = new Map() }
  setPixelRatio() {}
  setSize(w, h) { this.w = w; this.h = h }
  dispose() { this.boite.remove(); this.vus.clear() }
  creer(p) {
    const e = document.createElement(p.src ? 'img' : 'div'), q = p.src ? Math.min(1, 620 / Math.max(p.src.naturalWidth, p.src.naturalHeight)) : 0, u = p.seule ? 200 : 260
    const n = p.src ? [p.src.naturalWidth * q, p.src.naturalHeight * q].map(Math.round) : [Math.max(8, p.w * u), Math.max(8, p.h * u)]
    if (p.src) { e.src = p.src.src; e.alt = '' } else e.style.background = p.fond || 'none'
    if (p.bord) e.style.border = `${p.bord * u}px solid ${p.couleur}`
    e.style.width = `${n[0]}px`; e.style.height = `${n[1]}px`; this.boite.append(e)
    return { e, W: n[0], H: n[1] }
  }
  render(scene, cam) {
    scene.updateMatrixWorld(); cam.updateMatrixWorld()
    PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert())
    const liste = [], marche = (o) => { const ok = o.visible; if (o.userData.plat) liste.push([o, ok]); o.children.forEach((c) => { if (ok) marche(c); else cacher(c) }) }
    const cacher = (o) => { if (o.userData.plat) liste.push([o, false]); o.children.forEach(cacher) }
    marche(scene)
    const ordre = []
    for (const [o, visible] of liste) {
      const p = o.userData.plat; let v = this.vus.get(o)
      if (!v) { if (!visible) continue; this.vus.set(o, (v = this.creer(p))) }
      const m = visible && this.placer(o, p, v)
      if (!m) { if (!v.cache) { v.e.style.display = 'none'; v.cache = true } continue }
      if (v.cache !== false) { v.e.style.display = ''; v.cache = false }
      v.e.style.transform = m; p.maj?.(v.e)
      const op = p.opacite?.() ?? 1; if (op !== v.op) v.e.style.opacity = v.op = op
      const base = p.dans || o; ordre.push([o.renderOrder < 0 ? -1e3 : N.setFromMatrixPosition(base.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z + (p.rang || 0) * 1e-3, v])
    }
    ordre.sort((a, b) => a[0] - b[0]).forEach(([, v], i) => { if (v.z !== i) v.e.style.zIndex = v.z = i })
  }
  placer(o, p, v) {
    const e = M.multiplyMatrices(PV, o.matrixWorld).elements, X = this.w / 2, Y = this.h / 2
    // colonnes : axe x, axe y, coin haut gauche, en coordonnées d'écran homogènes
    const ecran = (a, b, d) => [X * (a + d), Y * (d - b), d]
    let ax = [e[0] * p.w, e[1] * p.w, e[3] * p.w]; const ay = [-e[4] * p.h, -e[5] * p.h, -e[7] * p.h], k = e[15]
    if (k <= 0.01) return null
    let c = [0, 1, 2].map((i) => e[[12, 13, 15][i]] - ax[i] / 2 - ay[i] / 2)
    if (p.seule) { // face d'une boîte : invisible de dos, éclairée selon son orientation
      const pt = (q) => { const s = ecran(...q); return [s[0] / s[2], s[1] / s[2]] }, a = pt(c), b = pt(c.map((t, i) => t + ax[i])), d = pt(c.map((t, i) => t + ay[i]))
      if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) <= 0.5) return null
      if (!p.src) { // les photos gardent leur propre lumière
        const w = o.matrixWorld.elements, l = Math.round(Math.min(1.05, Math.max(0.7, 0.76 + 0.29 * N.set(w[8], w[9], w[10]).normalize().dot(LUM))) * 40) / 40
        if (l !== v.l) { v.l = l; const t = `rgb(${rvb(p.couleur || p.fond).map((n) => Math.round(Math.min(255, n * l)))})`; v.e.style[p.bord ? 'borderColor' : 'background'] = t }
      }
    }
    if (p.miroir) { c = c.map((t, i) => t + ax[i]); ax = ax.map((t) => -t) }
    const A = ecran(...ax).map((t) => t / v.W / k), B = ecran(...ay).map((t) => t / v.H / k), C = ecran(...c).map((t) => t / k), f = (n) => n.toFixed(7)
    return `matrix3d(${f(A[0])},${f(A[1])},0,${f(A[2])},${f(B[0])},${f(B[1])},0,${f(B[2])},0,0,1,0,${f(C[0])},${f(C[1])},0,${f(C[2])})`
  }
}
