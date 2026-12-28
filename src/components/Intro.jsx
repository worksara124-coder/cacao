import { useState } from 'react'
import { INTRO } from '../data.js'
import IntroChocolat from './IntroChocolat.jsx'
import IntroLumiere from './IntroLumiere.jsx'

export default function Intro() {
  const [la, setLa] = useState(true)
  if (!la) return null
  return INTRO === 'chocolat' ? <IntroChocolat fermer={() => setLa(false)} /> : <IntroLumiere fermer={() => setLa(false)} />
}
