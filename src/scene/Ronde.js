import { THREE, Scene3D, volume, doux, mix } from './kit.js'

const PRODUITS = [['noir', 0.3, 0.32], ['rocher', 0.42, 0.1], ['caramel', 0.32, 0.32], ['orange', 0.36, 0.06]]
const DECOR = [['amande', 0.26], ['noisette', 0.4], ['eclat', 0.16], ['demi', 0.3], ['amande', 0.26], ['noisette', 0.4], ['eclat', 0.16], ['demi', 0.3]]

// Ronde de pralines : le défilement la fait tourner, celle de devant est présentée.
export default class Ronde extends Scene3D {
  async charger(annoncer) {
    this.annoncer = annoncer
    this.p = await Promise.all(PRODUITS.map(async ([n, relief, brillant]) => { const v = await volume(n, { relief, brillant, grille: 110 }); this.scene.add(v); return v }))
    this.d = await Promise.all(DECOR.map(async ([n, relief]) => { const v = await volume(n, { relief, grille: 50 }); this.scene.add(v); return v }))
  }
  maj() {
    if (!this.d) return
    const m = this.souris, n = 4, tour = doux(0, 1, this.s) * 0 + this.s * (n - 1), et = this.etroit
    // marque un temps d'arrêt sur chaque praline
    const a = Math.floor(tour), f = tour - a, pos = Math.max(0, Math.min(n - 1, a + doux(0.25, 0.75, f)))
    const devant = Math.round(pos); if (devant !== this.devant) { this.devant = devant; this.annoncer(devant) }
    const R = et ? 2.6 : Math.min(4.6, this.W * 0.33), y0 = et ? 0.75 : 0.3
    this.cam.position.set(m.x * 0.6, 0.7 + m.y * 0.4, 13); this.cam.lookAt(0, 0.1, 0)
    this.p.forEach((g, i) => {
      const an = ((i - pos) / n) * 6.28318, z = Math.cos(an), av = (z + 1) / 2
      g.position.set(Math.sin(an) * R, y0 + (1 - av) * 0.8 + Math.sin(this.t * 0.8 + i) * 0.07, z * R - R * 0.62)
      g.scale.setScalar(mix(1.5, et ? 2.45 : 2.95, av ** 2))
      const f1 = av ** 6
      g.rotation.set(Math.sin(this.t * 0.6 + i) * 0.1 - m.y * 0.3 * f1, Math.sin(this.t * 0.75 + i) * 0.38 * f1 + m.x * 0.4 * f1 - Math.sin(an) * 0.35, Math.sin(this.t * 0.5 + i) * 0.04)
      g.userData.teinte.value = mix(0.82, 1.04, av ** 1.5)
    })
    this.d.forEach((g, i) => {
      const an = (i / 8) * 6.28318 - pos * 1.05 + this.t * 0.05 + 0.4, z = Math.cos(an), av = (z + 1) / 2
      g.position.set(Math.sin(an) * R * 1.7, y0 + 0.2 + Math.sin(i * 2.7) * 1.7 + Math.sin(this.t * 0.7 + i) * 0.1, z * 1.2 - R * 1.35)
      g.scale.setScalar(0.62 + (i % 3) * 0.12)
      g.rotation.set(Math.sin(this.t * 0.5 + i) * 0.5, Math.cos(this.t * 0.4 + i) * 0.6, i + this.t * 0.12)
      g.userData.teinte.value = mix(0.85, 1, av)
    })
  }
}
