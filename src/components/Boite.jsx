import { img } from '../data.js'

// Une boîte à tiroir en couches : ombres, tiroir qui glisse, étui.
export default function Boite({ c }) {
  return (
    <div className="boite-c" role="img" aria-label={`Coffret ${c.nom} ouvert sur six pralines`}>
      <div className="b-pose"><div className="b-incline">
        <img className="b-glisse" src={img('coffrets/ombre-tiroir.webp')} alt="" />
        <img src={img('coffrets/ombre-etui.webp')} alt="" />
        <div className="b-fente"><img className="b-glisse" src={img(`coffrets/${c.id}-tiroir.webp`)} alt="" /></div>
        <img className="b-etui" src={img(`coffrets/${c.id}-etui.webp`)} alt="" />
      </div></div>
    </div>
  )
}
