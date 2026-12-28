import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Filet de chocolat qui se dessine en serpentant pendant le défilement.
// points : tracé en fractions du bloc [x, y] ; « tour » suit une section épinglée, sinon la pointe suit l'écran.
export default function Fil({ points, etroit, tour }) {
  const ref = useRef()
  useEffect(() => {
    const svg = ref.current, traits = [...svg.querySelectorAll('path')], bloc = svg.parentElement, calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    let L = 1, table = [], l = 0, visible = false
    const tracer = () => {
      const w = bloc.clientWidth, h = bloc.clientHeight, P = (w < 760 ? etroit || points : points).map(([x, y]) => [x * w, y * h])
      const d = P.reduce((s, p, i) => {
        if (!i) return `M${p}`
        const a = P[i - 2] || P[i - 1], b = P[i - 1], n = P[i + 1] || p, k = 0.19
        return `${s}C${b[0] + (p[0] - a[0]) * k},${b[1] + (p[1] - a[1]) * k} ${p[0] - (n[0] - b[0]) * k},${p[1] - (n[1] - b[1]) * k} ${p}`
      }, '')
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
      traits.forEach((t) => t.setAttribute('d', d)); L = traits[0].getTotalLength(); traits.forEach((t) => { t.style.strokeDasharray = `${L} ${L + 60}` })
      // jusqu'où dessiner pour que la pointe arrive à une hauteur donnée
      table = []; let y = -1e9; for (let i = 0; i <= 160; i++) { y = Math.max(y, traits[0].getPointAtLength((L * i) / 160).y); table.push(y) }
      poser()
    }
    const poser = () => traits.forEach((t) => { t.style.strokeDashoffset = L - (calme ? L : l) })
    const suivre = (_, dt) => {
      if (!visible) return
      let but
      if (tour) { const s = bloc.parentElement, r = s.getBoundingClientRect(); but = L * Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (r.height - innerHeight * 0.55))) }
      else { const y = innerHeight * 0.66 - bloc.getBoundingClientRect().top, i = table.findIndex((v) => v > y); but = (L * (i < 0 ? 160 : Math.max(0, i - 1))) / 160 }
      if (Math.abs(but - l) < 0.3) return
      l += (but - l) * (1 - Math.exp(-Math.min(dt, 60) / 190)); poser()
    }
    const ro = new ResizeObserver(tracer); ro.observe(bloc)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(bloc)
    if (!calme) gsap.ticker.add(suivre)
    return () => { ro.disconnect(); io.disconnect(); gsap.ticker.remove(suivre) }
  }, [])
  return <svg className="fil" ref={ref} aria-hidden="true"><path className="f-ombre" /><path className="f-choco" /><path className="f-reflet" /></svg>
}
