import { THREE, Scene3D, volume, clamp, doux } from './kit.js'
import { TRUFFES } from '../data.js'

const RELIEF = { 'c-fondant': [0.42, 0.14], 'c-rose': [0.47, 0.22], 'c-pistache': [0.42, 0.14], 'c-caramel': [0.42, 0.18], 'c-rocher': [0.4, 0.12], 'c-ivoire': [0.47, 0.18] }

// Six truffes posées sur le même sol : elles roulent de l'une à l'autre.
export default class Carrousel extends Scene3D {
  constructor(canvas, o) { super(canvas, { ...o, fov: 12, z: 30 }); this.pos = 0; this.repos = 0 }
  async charger(annoncer) {
    this.b = await Promise.all(TRUFFES.map(async ({ image }) => {
      const [relief, brillant] = RELIEF[image] || [0.42, 0.14], g = await volume(image, { relief, brillant, grille: 120, dos: false })
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false,
        vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        // ombre large et douce, plus un contact sombre sous la truffe
        fragmentShader: `varying vec2 v; void main(){ float l=1.-smoothstep(0.,1.,length(v-vec2(.06,0.))/.94); vec2 q=(v-vec2(-.02,.1))*vec2(2.15,2.6); float c=1.-smoothstep(0.,1.,length(q)); gl_FragColor=vec4(.16,.09,.07,l*l*.5+c*c*.55); }` }))
      o.userData.plat = { w: 1, h: 1, fond: 'radial-gradient(ellipse 25% 21% at 49% 45%, rgba(41,23,18,.55), transparent), radial-gradient(closest-side at 52% 50%, rgba(41,23,18,.5), rgba(41,23,18,.16) 50%, transparent)' }
      o.renderOrder = -1; this.scene.add(o, g); return { g, o }
    }))
    this.annoncer = annoncer; annoncer(this, 0)
  }
  // le CSS donne la taille et la place de la truffe centrale
  taille() {
    super.taille()
    const zone = this.canvas.parentElement.querySelector('.c-zone'); if (!zone) return
    const c = this.canvas.getBoundingClientRect(), r = zone.getBoundingClientRect(), u = this.H / c.height
    this.D = r.width * u; this.y0 = -(r.top + r.height / 2 - c.top - c.height / 2) * u
    this.x0 = (r.left + r.width / 2 - c.left - c.width / 2) * u; this.x0Px = this.x0 / u
    // la suivante dépasse au bord droit ; la précédente sort entièrement à gauche, sous le texte
    this.pas = Math.max(this.W / 2 - this.x0 + this.D * 0.22, this.D * 1.09); this.pasG = this.W / 2 + this.x0 + this.D * 0.8; this.pasPx = this.pas / u
    this.fondu = this.canvas.parentElement.querySelector('.c-fondu')
  }
  fixer(n) { this.pos = n; this.dessiner(0) } // animations réduites
  maj(dt) {
    if (!this.b) return
    if (!this.calme) {
      // suit le défilement, puis se pose sur la truffe la plus proche quand il s'arrête
      const brut = this.ts * (this.b.length - 1); this.repos = brut === this.avantBrut ? this.repos + dt : 0; this.avantBrut = brut
      const a = Math.floor(brut), cible = this.repos > 0.14 ? Math.round(brut) : a + doux(0.18, 0.82, brut - a)
      this.pos += (cible - this.pos) * (1 - Math.exp(-dt * 7)); this.pos = Math.min(this.b.length - 1, Math.max(0, this.pos))
      const devant = Math.round(this.pos); if (devant !== this.devant) { this.devant = devant; this.annoncer(this, devant) }
    }
    const n = this.b.length, m = this.souris, D = this.D
    if (this.fondu) this.fondu.style.opacity = clamp(1.15 - Math.abs(this.pos - Math.round(this.pos)) * 4)
    this.b.forEach(({ g, o }, i) => {
      const e = ((((i - this.pos + n / 2) % n) + n) % n) - n / 2, x = this.x0 + e * (e > 0 ? this.pas : this.pasG)
      g.visible = o.visible = Math.abs(x) < this.W / 2 + D * 0.8
      if (!g.visible) return
      const centre = clamp(1 - Math.abs(e))
      g.position.set(x, this.y0, 0); g.scale.setScalar(D * 1.06)
      // un tour complet par pas : la photo finit toujours droite
      g.rotation.set(-m.y * 0.22 * centre, m.x * 0.34 * centre + Math.sin(this.t * 0.7 + i) * 0.07, -e * 6.28318 + Math.sin(this.t * 0.5 + i * 2) * 0.012)
      o.position.set(x + D * 0.05, this.y0 - D * 0.475, -0.5); o.scale.set(D * 1.42, D * 0.23, 1)
    })
  }
}
