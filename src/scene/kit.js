import * as THREE from '../vendor/three.module.js'
import { img } from '../data.js'
import { Plat, sansWebGL } from './plat.js'

export { THREE }
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export const doux = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

const cache = new Map()
// Les photos sont affichées telles quelles : aucune conversion de couleur.
export function photo(nom) {
  if (!cache.has(nom)) cache.set(nom, new Promise((ok, non) => new THREE.TextureLoader().load(img(nom.startsWith('../') ? nom.slice(3) : `relief/${nom}`), (t) => { t.anisotropy = 8; ok(t) }, undefined, non)))
  return cache.get(nom)
}

// Une photo détourée + son relief = un objet en volume, avec avant et arrière.
const VERT = `
uniform sampler2D zmap; uniform float relief, cote; varying vec2 vUv;
void main(){ vUv=uv; vec3 p=position; p.z+=texture2D(zmap,uv).r*relief*(cote>0.?1.:-.55); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`
const FRAG = `
uniform sampler2D map, zmap; uniform float relief, cote, brillant, teinte; uniform mat3 rot; varying vec2 vUv;
void main(){
  vec4 c=texture2D(map,vUv); if(c.a<.04) discard;
  float e=.012; vec3 n=normalize(vec3((texture2D(zmap,vUv-vec2(e,0.)).r-texture2D(zmap,vUv+vec2(e,0.)).r)*relief/(2.*e),(texture2D(zmap,vUv-vec2(0.,e)).r-texture2D(zmap,vUv+vec2(0.,e)).r)*relief/(2.*e),1.));
  vec3 m=n; m.z*=cote; vec3 w=normalize(rot*m), l=normalize(vec3(-.45,.7,.75)), h=normalize(l+vec3(0.,0.,1.));
  float k=1.+.75*(dot(w,l)-(cote>0.?dot(n,l):.9)); float s=pow(max(dot(w,h),0.),38.)-pow(max(dot(n,h),0.),38.);
  if(cote<0.){ c.rgb=texture2D(map,vUv,2.5).rgb*.8; k=.72+.4*max(dot(w,l),0.); s=0.; }
  vec3 col=c.rgb*clamp(k,.5,1.4)*teinte+max(s,0.)*brillant*vec3(1.,.9,.75);
  gl_FragColor=vec4(col, c.a); }`
export async function volume(nom, { relief = 0.3, brillant = 0.12, grille = 90, fichier = nom, dos = true } = {}) {
  const [map, zmap] = await Promise.all([photo(`${fichier}.webp`), photo(`${nom}-z.png`)])
  if (sansWebGL()) { const p = new THREE.Group(); p.userData = { plat: { w: 1, h: 1, src: map.image }, teinte: { value: 1 } }; return p }
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 1, grille, grille), rot = { value: new THREE.Matrix3() }, teinte = { value: 1 }
  for (const cote of dos ? [-1, 1] : [1]) {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, alphaToCoverage: false,
      uniforms: { map: { value: map }, zmap: { value: zmap }, relief: { value: relief }, cote: { value: cote }, brillant: { value: brillant }, rot, teinte } }))
    m.onBeforeRender = () => rot.value.setFromMatrix4(m.matrixWorld).multiplyScalar(1 / m.getWorldScale(tmp).x)
    g.add(m)
  }
  g.userData.teinte = teinte
  return g
}
const tmp = new THREE.Vector3()

export async function ombre(nom, force = 0.6) {
  const z = await photo(`${nom}-z.png`)
  return new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false,
    uniforms: { z: { value: z }, f: { value: force }, flou: { value: 0.03 } },
    vertexShader: 'varying vec2 v; void main(){ v=(uv-.5)*1.5+.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D z; uniform float f, flou; varying vec2 v;
      float s(vec2 p){ return (p.x<0.||p.y<0.||p.x>1.||p.y>1.)?0.:smoothstep(0.,.5,texture2D(z,p).r); }
      void main(){ float a=0.; for(int i=0;i<16;i++){ float t=float(i)*2.4; a+=s(v+vec2(cos(t),sin(t))*sqrt(float(i)/16.)*flou*2.6); } gl_FragColor=vec4(.12,.055,.03,a/16.*f); }` }))
}

// Résolution commune à toutes les scènes : elle baisse par paliers si l'appareil peine.
let qualite = 1

// Base commune : rendu, taille, souris, pause hors écran.
export class Scene3D {
  constructor(canvas, { calme, fov = 30, z = 13 }) {
    this.canvas = canvas; this.calme = calme
    this.plat = sansWebGL()
    this.r = this.plat ? new Plat(canvas) : new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true })
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 60); this.cam.position.z = z
    this.H = 2 * z * Math.tan((fov / 2) * (Math.PI / 180)); this.souris = { x: 0, y: 0, tx: 0, ty: 0, dedans: 0, tdedans: 0 }
    this.t = 0; this.s = 0; this.ts = 0
  }
  demarrer() {
    const c = this.canvas, move = (e) => {
      if (e.pointerType !== 'mouse' || this.calme) return
      const r = c.getBoundingClientRect(); this.souris.tx = ((e.clientX - r.left) / r.width) * 2 - 1; this.souris.ty = 1 - ((e.clientY - r.top) / r.height) * 2
      this.souris.tdedans = Math.abs(this.souris.tx) < 1 && Math.abs(this.souris.ty) < 1 ? 1 : 0
      if (!this.souris.tdedans) this.souris.tx = this.souris.ty = 0 // souris ailleurs : retour au repos
    }
    const ro = new ResizeObserver(() => { this.taille(); this.dessiner(0) }); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(this.id); this.vu = e.isIntersecting; if (this.vu) { this.s = this.ts; this.avant = performance.now(); this.id = requestAnimationFrame(boucle) } }); io.observe(c)
    const boucle = (n) => {
      if (!this.vu) return
      const ecart = Math.max(0, n - this.avant) // la première image peut dater d'avant : jamais de temps négatif
      if (this.palier !== qualite) this.taille() // avant de dessiner : redimensionner efface l'image
      this.dessiner(Math.min(0.05, ecart / 1000)); this.avant = n
      if (!document.documentElement.classList.contains('intro-active')) {
        this.moy = (this.moy || 20) + (Math.min(ecart, 200) - (this.moy || 20)) * 0.08; this.vues = (this.vues || 0) + 1
        if (this.vues > 30 && this.moy > 27 && qualite > 0.45) { qualite *= 0.78; this.vues = 0; this.moy = 20 }
      }
      if (!this.calme) this.id = requestAnimationFrame(boucle)
    }
    addEventListener('pointermove', move, { passive: true })
    this.taille()
    this.fin = () => { cancelAnimationFrame(this.id); this.vu = false; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); this.r.dispose() }
  }
  taille() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1
    this.palier = qualite; this.r.setPixelRatio(Math.max(0.6, Math.min(devicePixelRatio, w < 760 ? 1.75 : 2) * qualite)); this.r.setSize(w, h, false)
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.W = (this.H * w) / h; this.etroit = w < 760
  }
  dessiner(dt) {
    // rien à dessiner sous l'intro, une fois la première image prête
    if (this.prete && document.documentElement.classList.contains('intro-active')) return
    this.prete = true
    if (!this.calme) this.t += dt
    const k = 1 - Math.exp(-dt * 5), m = this.souris
    m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.dedans += (m.tdedans - m.dedans) * k
    this.s = this.calme ? this.ts : this.s + (this.ts - this.s) * (1 - Math.exp(-dt * 7))
    this.maj(dt); this.r.render(this.scene, this.cam)
  }
}
