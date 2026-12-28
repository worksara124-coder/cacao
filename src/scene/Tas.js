import { THREE, Scene3D, volume, ombre, doux, mix } from './kit.js'

// x, y : position sur le marbre (px d'un plan 2200 × 1100), taille, angle, photo
const T = [
  [1010, 150, 240, 8, 'truffe'], [1300, 165, 262, -14, 'rocher'], [1560, 270, 250, 20, 'truffe'], [760, 265, 262, -22, 'noir'], [560, 470, 250, 18, 'truffe'],
  [1010, 330, 278, -30, 'truffe'], [1265, 385, 280, 6, 'noir'], [1500, 500, 278, -10, 'truffe'], [775, 500, 274, 12, 'rocher'], [1730, 470, 230, 28, 'noir'],
  [610, 735, 258, -16, 'caramel'], [1015, 585, 296, 24, 'rocher'], [1300, 640, 284, -24, 'truffe'], [1560, 735, 268, -6, 'rocher'], [850, 765, 278, -8, 'truffe'],
  [1110, 850, 280, 10, 'noir'], [1390, 895, 252, 14, 'caramel'], [890, 985, 230, 30, 'rocher'],
  [385, 610, 150, 20, 'eclat'], [430, 860, 185, -20, 'eclat'], [1770, 800, 160, 14, 'eclat'], [1240, 1020, 130, -8, 'eclat'],
  [370, 430, 100, 10, 'noisette'], [1850, 645, 108, -10, 'demi'], [1680, 960, 104, -20, 'noisette'], [1880, 300, 120, 30, 'amande'], [250, 760, 120, -40, 'amande'],
]
const REL = { truffe: 0.36, rocher: 0.42, noir: 0.3, caramel: 0.3, eclat: 0.16, noisette: 0.4, demi: 0.3, amande: 0.26 }

export default class Tas extends Scene3D {
  async charger() {
    const noms = [...new Set(T.map((t) => t[4]))], mod = {}, omb = {}
    await Promise.all(noms.map(async (n) => { mod[n] = await volume(n, { relief: REL[n], brillant: n === 'noir' || n === 'caramel' ? 0.3 : 0.08, grille: this.canvas.clientWidth < 760 ? 60 : 90 }); omb[n] = await ombre(n) }))
    this.root = new THREE.Group(); this.scene.add(this.root)
    this.objets = T.map(([x, y, s, a, n], i) => {
      const g = new THREE.Group(), v = mod[n].clone(), o = omb[n].clone(); o.material = omb[n].material.clone(); o.renderOrder = -1
      // chaque copie garde sa propre rotation pour l'éclairage
      v.children.forEach((m) => { m.material = m.material.clone(); const rot = m.material.uniforms.rot; m.onBeforeRender = () => { rot.value.setFromMatrix4(m.matrixWorld).multiplyScalar(1 / (this.root.scale.x * taille)); m.material.uniformsNeedUpdate = true } })
      const taille = (s / 2200) * 14, miroir = (n === 'truffe' || n === 'rocher') && i % 2 ? -1 : 1
      v.children.forEach((m) => { m.material.uniforms.teinte.value = 0.93 + ((i * 7) % 5) * 0.03 }); v.scale.x = miroir; o.scale.x = miroir
      g.add(v); g.scale.setScalar(taille); this.root.add(o, g)
      return { g, o, taille, miroir, x: ((x - 1100) / 2200) * 14, y: ((550 - y) / 1100) * 7, a: (a * Math.PI) / 180, d: (i * 0.618) % 1, e: (i * 0.377) % 1, petit: s < 200, leve: 0, rx: 0, ry: 0, arrive: 0, i }
    })
    this.cam.lookAt(0, 0, 0)
  }
  taille() { super.taille(); if (this.root) this.root.scale.setScalar(Math.max(this.W / 14, this.H / 7) * (this.etroit ? 1.12 : 1)) }
  maj(dt) {
    if (!this.root) return
    // les pralines attendent la fin de l'intro
    if (document.documentElement.classList.contains('intro-active')) { this.t = 0; dt = 0 }
    const m = this.souris, k = this.root.scale.x, mx = (m.x * this.W) / 2 / k, my = (m.y * this.H) / 2 / k, s = this.s
    this.cam.position.set(m.x * 0.7, m.y * 0.45 - s * 1.2, 13); this.cam.lookAt(0, 0, 0)
    for (const p of this.objets) {
      p.arrive = this.calme ? 1 : Math.min(1, p.arrive + dt / (0.95 + p.d * 0.5) * (this.t > p.e * 0.7 ? 1 : 0))
      const q = 1 - (1 - p.arrive) ** 3, chute = 1 - q
      // les pralines proches de la souris se soulèvent et s'inclinent vers elle
      const dx = mx - p.x, dy = my - p.y, pr = Math.exp(-(dx * dx + dy * dy) / 2.6) * m.dedans
      p.leve += (pr - p.leve) * (1 - Math.exp(-dt * 6))
      const cx = Math.max(-0.55, Math.min(0.55, dx * 0.3)) * p.leve, cy = Math.max(-0.55, Math.min(0.55, -dy * 0.3)) * p.leve
      p.ry += (cx - p.ry) * (1 - Math.exp(-dt * 7)); p.rx += (cy - p.rx) * (1 - Math.exp(-dt * 7))
      const vol = Math.max(0, s - p.d * 0.18), flot = Math.sin(this.t * 0.9 + p.i) * 0.03
      const z = p.taille * 0.12 + p.leve * 0.75 + chute * 10 + vol * (2.6 + p.e * 3.4) + flot
      const ec = 1 + vol * 0.75
      p.g.position.set(p.x * ec, p.y * ec + vol * 0.6, z)
      p.g.rotation.set(p.rx + Math.sin(this.t * 0.7 + p.i * 2) * 0.05 + vol * (p.d - 0.5) * 1.1 + chute * 1.2, p.ry + Math.cos(this.t * 0.6 + p.i) * 0.06 + vol * (p.e - 0.5) * 1.2, p.a + chute * (p.e - 0.5) * 3 + vol * (p.d - 0.5))
      p.g.renderOrder = 1
      p.o.position.set(p.x * ec + 0.09 + z * 0.13, p.y * ec - 0.13 - z * 0.2, 0.001); p.o.rotation.z = p.g.rotation.z
      const eo = p.taille * (1.04 + z * 0.06); p.o.scale.set(eo * p.miroir, eo, 1); p.o.material.uniforms.f.value = 0.85 / (1 + z * 1.1); p.o.material.uniforms.flou.value = 0.03 + Math.min(0.16, z * 0.05)
    }
  }
}
