import { THREE, Scene3D, photo } from './kit.js'

// La photo de la vague prend vie : le chocolat ondule et la lumière glisse dessus.
export default class Coulee extends Scene3D {
  async charger() {
    if (this.plat) { this.r.dispose(); throw new Error('effet liquide sans WebGL') }
    const [map, masque] = await Promise.all([photo('../scenes/03-Vague.webp'), photo('vague-m.png')]); this.ratio = map.image.width / map.image.height
    this.u = { map: { value: map }, masque: { value: masque }, t: { value: 0 }, m: { value: new THREE.Vector2() }, ech: { value: new THREE.Vector2(1, 1) } }
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, transparent: true,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D map, masque; uniform float t; uniform vec2 m, ech; varying vec2 v;
        float choco(vec2 p){ return texture2D(masque,p,4.).r; }
        void main(){
          vec2 p=(v-.5)*ech+vec2(.5,.47)+m*.012; float k=choco(p), q=p.x*9.+p.y*5.;
          vec2 d=vec2(cos(q*.8-t*1.1)*.004,sin(q-t*1.5)*.011+sin(q*2.1-t*2.2)*.004);
          vec2 r=p+d*(.25+k); vec3 c=texture2D(map,r).rgb; float lum=dot(c,vec3(.3,.6,.1));
          float ch=texture2D(masque,r).r; c+=ch*pow(lum,1.5)*pow(.5+.5*sin(p.x*7.-p.y*4.-t*1.3),6.)*vec3(.4,.27,.18);
          gl_FragColor=vec4(c,smoothstep(.42,.8,texture2D(masque,r,-1.).r)*smoothstep(0.,.16,v.y)); }` })))
  }
  maj() {
    if (!this.u) return
    const a = this.cam.aspect; this.u.t.value = this.t; this.u.m.value.set(this.souris.x, this.souris.y)
    this.u.ech.value.set(a > this.ratio ? 0.96 : (0.96 * a) / this.ratio, a > this.ratio ? (0.96 * this.ratio) / a : 0.96)
  }
}
