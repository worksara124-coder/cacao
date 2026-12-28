import { THREE, Scene3D, volume, photo, doux, mix, clamp } from './kit.js'

// Positions en pixels du visuel d'origine : x, y, taille
const O = { x: 822, y: 505 }
const T = [
  { n: 'truffe-rayee', x: 905, y: 419.5, t: 296.4, z: 0.55, relief: 0.47, brillant: 0.16, d: 0.12, vx: 2.6, vy: 1.7, r: -1 },
  { n: 'truffe-spirale', x: 684.5, y: 484.5, t: 300.6, z: 0.95, relief: 0.47, brillant: 0.16, d: 0.34, vx: -2.9, vy: 1.1, r: 1 },
  { n: 'eclats-choco', x: 920, y: 596.5, t: 337, z: 1.9, relief: 0.22, brillant: 0.05, d: 0.62, vx: 1.5, vy: -0.7, r: 0.5 },
]
const rebond = (t) => { // chute avec petit rebond
  if (t <= 0) return 1
  if (t < 0.6) return 1 - (t / 0.6) ** 2
  if (t < 0.84) { const u = (t - 0.72) / 0.12; return 0.045 * (1 - u * u) }
  if (t < 1) { const u = (t - 0.92) / 0.08; return 0.012 * (1 - u * u) }
  return 0
}

export default class Truffes extends Scene3D {
  async charger() {
    this.root = new THREE.Group(); this.scene.add(this.root)
    const map = await photo('../hero/coulis.webp')
    this.coulis = new THREE.Mesh(new THREE.PlaneGeometry(9.05, 1.95, 60, 14), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { map: { value: map }, k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      // le chocolat s'étale depuis le centre, puis un reflet le parcourt
      fragmentShader: `uniform sampler2D map; uniform float k, t; varying vec2 v;
        void main(){ vec2 p=v; vec2 q=(v-vec2(.5,.42))*vec2(1.,.75); float r=length(q)+.025*sin(atan(q.y,q.x)*7.); float m=smoothstep(k*.72,k*.72-.05,r);
          vec4 c=texture2D(map,p+vec2(sin(p.y*20.+t)*.0009,sin(p.x*26.-t*1.3)*.0035)*step(.45,p.y)*0.6); float l=dot(c.rgb,vec3(.33));
          c.rgb+=pow(l,1.4)*pow(.5+.5*sin(v.x*8.-t*1.1),10.)*vec3(.55,.36,.24); gl_FragColor=vec4(c.rgb,c.a*m); }` }))
    let vu = -1
    this.coulis.userData.plat = { w: 9.05, h: 1.95, src: map.image, maj: (e) => { const k = Math.round(this.coulis.material.uniforms.k.value * 72); if (k !== vu) { vu = k; e.style.clipPath = k > 80 ? 'none' : `ellipse(${k}% ${k * 1.5}% at 50% 58%)` } } }
    this.coulis.position.set((822.5 - O.x) / 100, -(637.5 - O.y) / 100, 0); this.coulis.renderOrder = -1; this.root.add(this.coulis)
    this.o = await Promise.all(T.map(async (d) => { const g = await volume(d.n, { relief: d.relief, brillant: d.brillant, grille: 110 }); this.root.add(g); return { ...d, g, rx: 0, ry: 0 } }))
    this.a = 0
  }
  taille() {
    super.taille()
    const zone = this.canvas.parentElement.querySelector('.h-art'); if (!zone || !this.root) return
    const c = this.canvas.getBoundingClientRect(), r = zone.getBoundingClientRect(), u = this.H / c.height // unités par pixel
    this.root.scale.setScalar((r.width * u) / 9.05)
    this.pos = [(r.left + r.width / 2 - c.left - c.width / 2) * u, -(r.top + r.height / 2 - c.top - c.height / 2) * u]
    this.root.position.set(...this.pos, 0)
  }
  maj(dt) {
    if (!this.o) return
    if (this.calme) this.a = 9
    else if (!document.documentElement.classList.contains('intro-active')) this.a += dt
    const m = this.souris, s = this.s, a = this.a, u = this.coulis.material.uniforms
    u.k.value = 1.2 * (1 - (1 - clamp((a - 0.62) / 1.15)) ** 3); u.t.value = this.t
    this.root.rotation.set(-m.y * 0.05, m.x * 0.07, 0)
    for (const d of this.o) {
      const c = rebond((a - 0.1 - d.d * 0.8) / 1.1), e = doux(0, 1, s)
      const x = (d.x - O.x) / 100, y = -(d.y - O.y) / 100, k = 1 - d.z * this.root.scale.x / 13 // compense la perspective
      d.g.position.set(x * k + d.vx * e * 0.8 + (d.relief > 0.3 ? m.x * 0.05 * d.z : -m.x * 0.12), y * k + c * 7.5 + d.vy * e, d.z + e * 2.4)
      d.g.scale.setScalar((d.t / 100) * k)
      // chaque truffe roule sur elle-même : vers la souris, puis au défilement
      const vif = d.relief > 0.3 ? 1 : 0.15, repos = a > 2.6 ? 1 : 0
      const ry = (m.x * 0.42 + Math.sin(this.t * 0.55 + d.d * 9) * 0.07 * repos) * vif + d.r * e * 0.6, rx = -m.y * 0.32 * vif + e * 0.25
      d.ry += (ry - d.ry) * (1 - Math.exp(-dt * 6)); d.rx += (rx - d.rx) * (1 - Math.exp(-dt * 6))
      d.g.rotation.set(d.rx + c * 0.5, d.ry, -d.r * (c * 0.9 + e * 0.5))
      d.g.visible = a > 0.1
    }
  }
}
