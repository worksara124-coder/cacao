// Mot-symbole tracé d'après l'image d'intro. À remplacer par le fichier vectoriel officiel.
const C = (x) => `M${x + 28.5} 13.5A40 40 0 1 0 ${x + 28.5} 70.500`
const A = (x) => `M${x} 80L${x + 41} 4L${x + 82} 80`
export const TRACE = [C(41), A(107), C(254), A(317), 'M426.500 42A39 39 0 1 0 504.500 42A39 39 0 1 0 426.500 42']
// Version liée, celle du coffret et de l'intro
export const LIE = 'M36 8A20 20 0 1 0 40 32L55 3L75 43M106 8A20 20 0 1 0 110 32L125 3L145 43M182 23a20 20 0 1 1-40 0a20 20 0 1 1 40 0'
export default function Logo({ titre = 'CACAO' }) {
  return <svg className="logo" viewBox="1 1 183 44" role="img" aria-label={titre}><path d={LIE} fill="none" stroke="currentColor" strokeWidth="2" /></svg>
}
