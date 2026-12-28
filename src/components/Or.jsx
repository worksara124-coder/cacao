import { useEffect, useRef } from 'react'

// Feuilles d'or qui tombent en tournant sur elles-mêmes, avec profondeur.
export default function Or({ n }) {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, id = 0, avant = 0, visible = false
    const nb = Math.round(innerWidth < 760 ? n * 0.5 : n)
    const f = Array.from({ length: nb }, () => {
      const z = 0.35 + Math.random() ** 2 * 1.15, k = 5 + ((Math.random() * 3) | 0)
      return { x: Math.random(), y: Math.random(), z, a: Math.random() * 6.28, b: Math.random() * 6.28, va: 0.5 + Math.random() * 1.3, vb: (Math.random() - 0.5) * 1.6, d: Math.random() * 6.28,
        forme: Array.from({ length: k }, (_, i) => [(i / k) * 6.28, 0.5 + Math.random() * 0.6]) }
    })
    const taille = () => { const d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); dessin(0) }
    const dessin = (dt) => {
      x.clearRect(0, 0, w, h)
      for (const p of f) {
        p.a += p.va * dt; p.b += p.vb * dt; p.d += dt * 0.8; p.y += (dt * (16 + 34 * p.z)) / h; p.x += (Math.sin(p.d) * 9 * dt) / w
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random() }
        const face = Math.cos(p.a), r = 7 * p.z, l = Math.abs(face) // l : lumière selon l'inclinaison
        x.save(); x.translate(p.x * w, p.y * h); x.rotate(p.b); x.scale(1, 0.14 + 0.86 * l)
        x.fillStyle = l > 0.86 ? '#fff0bd' : `hsl(${41 + l * 4} ${62 + l * 16}% ${36 + l * 32}%)`
        x.beginPath(); p.forme.forEach(([a, q]) => x.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q)); x.fill(); x.restore()
      }
    }
    const boucle = (t) => { if (!visible) return; if (!document.documentElement.classList.contains('intro-active')) dessin(Math.max(0, Math.min(0.05, (t - avant) / 1000))); avant = t; id = requestAnimationFrame(boucle) }
    const ro = new ResizeObserver(taille); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(id); visible = e.isIntersecting && !calme; if (visible) { avant = performance.now(); id = requestAnimationFrame(boucle) } }); io.observe(c)
    return () => { visible = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect() }
  }, [n])
  return <canvas className="or" ref={ref} aria-hidden="true" />
}
