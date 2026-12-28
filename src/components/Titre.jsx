import { useEffect, useRef } from 'react'

// Titre du site : un premier mot au pinceau, qui s'écrit à l'écran, puis la suite en lettres fines.
// « | » choisit la coupure ; sinon elle se fait au premier espace.
export default function Titre({ children, as: T = 'h2' }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('vu'); io.disconnect() } }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el); return () => io.disconnect()
  }, [])
  const i = children.includes('|') ? children.indexOf('|') : children.indexOf(' ')
  const a = i < 0 ? children : children.slice(0, i), b = i < 0 ? '' : children.slice(i + 1)
  return <T className="titre" ref={ref}><i>{a}</i>{b && ' '}{b && <b>{b}</b>}</T>
}
