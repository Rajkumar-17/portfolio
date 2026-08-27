import { useCallback, useState } from 'react'
import { Overture } from './intro/Overture'
import { ScrollProgress } from './motion/ScrollProgress'
import { Rail } from './site/Rail'
import { Work } from './site/Work'
import { Skills } from './site/Skills'
import { Contact } from './site/Contact'

/**
 * A 1440px shell holding a two-column grid: the identity rail sticks on the
 * left, the content scrolls past it on the right. The contact band breaks the
 * shell and inverts, so the page ends on a floor rather than trailing off.
 *
 * `entered` only gates the rail's entrance, never its content.
 */
export default function App() {
  const [entered, setEntered] = useState(false)
  const handleDone = useCallback(() => setEntered(true), [])

  return (
    <>
      <Overture onDone={handleDone} />
      <ScrollProgress />

      <div className="gutter mx-auto max-w-shell">
        <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-24">
          <Rail start={entered} />
          <main className="lg:py-8">
            <Work />
            <Skills />
          </main>
        </div>
      </div>

      <Contact />
    </>
  )
}
