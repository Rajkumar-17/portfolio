import { useState } from 'react'
import { Overture } from './intro/Overture'
import { Graticule } from './survey/Graticule'
import { SurveyMap } from './survey/SurveyMap'
import { Compass } from './survey/Compass'
import { SectionBar } from './survey/SectionBar'
import { Sheet } from './survey/Sheet'
import { profile } from './data/content'
import type { SectionId } from './survey/sections'

export default function App() {
  const [open, setOpen] = useState<SectionId | null>(null)

  return (
    <div className="paper-grain fixed inset-0 bg-paper">
      <div className="laid-lines absolute inset-0">
        <Graticule
          corner={
            <button type="button" className="plate-label text-left leading-[1.15] text-ink">
              Me
              <br />
              nu
              <span className="mt-1 block h-px w-7 bg-ink/60" />
            </button>
          }
          title={
            <h1
              className="font-display text-2xl leading-none tracking-[0.14em] text-ink sm:text-4xl"
              style={{ textTransform: 'uppercase' }}
            >
              {profile.name}
            </h1>
          }
          north={<Compass size={92} />}
          footer={<SectionBar active={open} onPick={setOpen} />}
        >
          <SurveyMap active={open} onOpen={setOpen} />
        </Graticule>
      </div>

      <Sheet id={open} onClose={() => setOpen(null)} />
      <Overture onOpen={() => {}} />
    </div>
  )
}
