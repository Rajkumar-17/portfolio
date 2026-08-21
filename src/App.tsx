import { useState } from 'react'
import { Plate } from './engrave/Plate'
import { Overture } from './engrave/Overture'

export default function App() {
  const [revealed, setRevealed] = useState(false)

  return (
    <div className="paper-grain fixed inset-0 bg-paper">
      <Plate revealed={revealed} />
      <Overture onOpen={() => setRevealed(true)} />
    </div>
  )
}
