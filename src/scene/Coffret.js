import { THREE, Scene3D, volume, photo, doux, mix, clamp } from './kit.js'
import { face as plan } from './plat.js'

const L = 1.62, HT = 3, P = 0.62, E = 0.045
const VERT = 'varying vec2 v; varying vec3 n; void main(){ v=uv; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
const FRAG = `uniform sampler2D map; uniform vec3 uni; uniform float photo; varying vec2 v; varying vec3 n;
void main(){ vec3 c=mix(uni,texture2D(map,v).rgb,photo); float d=dot(normalize(n),normalize(vec3(-.4,.55,.85))); gl_FragColor=vec4(c*clamp(.76+.29*d,.7,1.05),1.); }`

export default class Coffret extends Scene3D {
  async charger(annoncer) {
    this.annoncer = annoncer
    const [face, cote, dessus, inter] = await Promise.all(['face.webp', 'cote.webp', 'dessus.webp', 'interieur.webp'].map(photo))
    if (this.plat) this.monter(face, cote, dessus, inter, (await photo('plateau.webp')).image)
    else {
    const mat = (map, hex = '#efe5d8') => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: map || null }, uni: { value: new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace) }, photo: { value: map ? 1 : 0 } } })
    const creme = mat(null), brun = mat(null, '#3b2018')
    const boite = (w, h, d, mats, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); parent.add(m); return m }
    const g = (this.g = new THREE.Group()); this.scene.add(g)
    // corps creux : dos, haut, bas, côtés. Ordre des faces : +x -x +y -y +z -z
    const cd = mat(cote), cg = mat(cote.clone()); cg.uniforms.map.value.wrapS = THREE.RepeatWrapping; cg.uniforms.map.value.repeat.x = -1; cg.uniforms.map.value.needsUpdate = true
    cg.fragmentShader = FRAG.replace('texture2D(map,v)', 'texture2D(map,vec2(1.-v.x,v.y))')
    boite(L, HT, E, creme, 0, 0, -P / 2 + E / 2, g)
    boite(L, E, P, [creme, creme, mat(dessus), creme, creme, creme], 0, HT / 2 - E / 2, 0, g)
    boite(L, E, P, creme, 0, -HT / 2 + E / 2, 0, g)
    boite(E, HT - 2 * E, P - E, [cd, brun, brun, brun, brun, brun], L / 2 - E / 2 - 0.004, 0, 0, g)
    boite(E, HT - 2 * E, P - E, [brun, cg, brun, brun, brun, brun], -L / 2 + E / 2 + 0.004, 0, 0, g)
    const plateau = await volume('plateau', { relief: 0.13, brillant: 0.06, grille: 130, dos: false })
    plateau.scale.set(L - 2 * E, HT - 2 * E, 1); plateau.position.z = P / 2 - E - 0.15
    plateau.children[0].onBeforeRender = () => plateau.children[0].material.uniforms.rot.value.setFromMatrix4(new THREE.Matrix4().extractRotation(plateau.matrixWorld))
    g.add(plateau)
    // couvercle : charnière en haut
    const lid = (this.lid = new THREE.Group()); lid.position.set(0, HT / 2, P / 2 - E / 2); g.add(lid)
    boite(L, HT, E, [creme, creme, creme, creme, mat(face), creme], 0, -HT / 2, 0, lid)
    const int = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.06, HT - 0.06), mat(inter)); int.rotation.x = Math.PI; int.position.set(0, -HT / 2, -E / 2 - 0.003); lid.add(int)
    }
    // pralines qui sortent du coffret
    this.sort = await Promise.all([['rocher', -0.36, 0.72, 0.42, -2.05, 1.5], ['noir', 0.38, -0.36, 0.3, 1.95, -0.5], ['truffe', -0.38, -0.34, 0.36, -1.75, -0.25], ['caramel', 0.42, 0.5, 0.3, 1.8, 1.35]].map(async ([n, x, y, r, ax, ay], i) => {
      const v = await volume(n, { relief: r, brillant: 0.15 }); this.scene.add(v); return { v, x, y, i, ax, ay }
    }))
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(70,45,30,.6)'); gr.addColorStop(0.5, 'rgba(70,45,30,.2)'); gr.addColorStop(1, 'rgba(70,45,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128)
    this.sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); this.sol.renderOrder = -2; this.sol.userData.plat = { w: 1, h: 1, fond: 'radial-gradient(closest-side, rgba(70,45,30,.45), rgba(70,45,30,.15) 50%, transparent)' }; this.scene.add(this.sol)
  }
  // sans WebGL : la même boîte, face par face
  monter(face, cote, dessus, inter, plateau) {
    const g = (this.g = new THREE.Group()), lid = (this.lid = new THREE.Group()), D = Math.PI / 2, CREME = '#efe5d8', BRUN = '#3b2018'; this.scene.add(g); g.add(lid); lid.position.set(0, HT / 2, P / 2 - E)
    const poser = (parent, w, h, x, y, z, rx, ry, o) => { const f = plan(w, h, { seule: true, dans: g, fond: CREME, ...o }); f.position.set(x, y, z); f.rotation.set(rx, ry, 0); parent.add(f); return f }
    const p = P - E, zc = -E / 2, f = 0.15
    poser(g, L, HT, 0, 0, -P / 2, 0, Math.PI); poser(g, L, p, 0, HT / 2, zc, -D, 0, { src: dessus.image }); poser(g, L, p, 0, -HT / 2, zc, D, 0)
    poser(g, p, HT, L / 2, 0, zc, 0, D, { src: cote.image }); poser(g, p, HT, -L / 2, 0, zc, 0, -D, { src: cote.image, miroir: true })
    const zi = P / 2 - E - f / 2, l = L - 2 * E, h = HT - 2 * E
    this.dedans = [poser(g, l, h, 0, 0, zi - f / 2, 0, 0, { src: plateau, rang: 1 }), poser(g, f, h, l / 2, 0, zi, 0, -D, { fond: BRUN, rang: 2 }), poser(g, f, h, -l / 2, 0, zi, 0, D, { fond: BRUN, rang: 2 }), poser(g, l, f, 0, h / 2, zi, D, 0, { fond: BRUN, rang: 2 }), poser(g, l, f, 0, -h / 2, zi, -D, 0, { fond: BRUN, rang: 2 }), poser(g, L, HT, 0, 0, P / 2 - E, 0, 0, { fond: 'none', bord: E, couleur: CREME, rang: 3 })]
    const c = { rang: 5 }
    poser(lid, L, HT, 0, -HT / 2, E, 0, 0, { ...c, src: face.image }); this.dedans.push(poser(lid, L, HT, 0, -HT / 2, 0, Math.PI, 0, { ...c, src: inter.image }))
    poser(lid, L, E, 0, 0, E / 2, -D, 0, c); poser(lid, L, E, 0, -HT, E / 2, D, 0, c); poser(lid, E, HT, L / 2, -HT / 2, E / 2, 0, D, c); poser(lid, E, HT, -L / 2, -HT / 2, E / 2, 0, -D, c)
  }
  maj() {
    if (!this.sol) return
    const s = this.s, m = this.souris, o = doux(0.38, 0.72, s), pop = doux(0.64, 0.92, s), ent = doux(-0.55, 0, s)
    const px = this.etroit ? 0 : -this.W * 0.2, k = this.etroit ? Math.min(this.W / 3.9, 0.86) : Math.min(this.W / 8.8, 1.5)
    const ech = k * mix(1, this.etroit ? 0.62 : 0.74, o), py = this.etroit ? -this.H * 0.17 : 0
    this.g.scale.setScalar(ech)
    this.g.position.set(px, py + mix(0, -1.15, o) * ech + Math.sin(this.t * 0.8) * 0.04, 0)
    this.g.rotation.set(mix(0.06, -0.5, o) - m.y * 0.08, mix(-5.2, -0.42, doux(-0.5, 0.28, s)) + o * 0.62 + m.x * 0.22, 0)
    this.lid.rotation.x = -o * 2.75; this.dedans?.forEach((f) => { f.visible = o > 0.002 })
    this.g.visible = ent > 0.001 || this.calme
    this.sol.position.set(px, py - mix(1.62, 2.35, o) * ech, -1); this.sol.scale.set(3.6 * ech, 0.75 * ech, 1); this.sol.material.opacity = 0.75
    const v = new THREE.Vector3()
    const phase = s > 0.6 ? 1 : 0; if (phase !== this.phase) { this.phase = phase; this.annoncer?.(phase) }
    this.sort.forEach(({ v: p, x, y, i, ax, ay }) => {
      const q = clamp(pop * 1.35 - i * 0.1), e = 1 - (1 - q) ** 3
      p.visible = q > 0.01
      v.set(x, y, 0.35); this.g.localToWorld(v)
      const l = this.etroit ? 0.82 : 1
      p.position.set(mix(v.x, px + ax * l * ech, e), mix(v.y, py + (ay - 1) * ech, e) + Math.sin(this.t + i * 2) * 0.05 + Math.sin(e * 3.1416) * 0.5, mix(v.z, 1.6, e))
      p.scale.setScalar(ech * mix(0.45, i % 2 ? 0.86 : 0.98, e))
      p.rotation.set(Math.sin(this.t * 0.7 + i) * 0.16 - m.y * 0.2, Math.sin(this.t * 0.6 + i * 2) * 0.35 + m.x * 0.3, (1 - e) * 1.4)
    })
  }
}
