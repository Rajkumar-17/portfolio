import { useState } from 'react'
import { Overture } from './intro/Overture'
import { SurveyMap } from './survey/SurveyMap'
import { MapFrame } from './survey/MapFrame'
import { SectionBar } from './survey/SectionBar'
import { Sheet } from './survey/Sheet'
import type { SectionId } from './survey/sections'

export default function App() {
  const [open, setOpen] = useState<SectionId | null>(null)

  return (
    <div className="paper-grain fixed inset-0 bg-paper">
      <div className="laid-lines absolute inset-0">
        {/* the plan, inset so the sheet furniture has margins */}
        <div className="absolute inset-x-0 bottom-[6.5rem] top-[7.5rem] px-4 sm:bottom-28 sm:top-32 sm:px-10">
          <SurveyMap active={open} onOpen={setOpen} />
        </div>

        <MapFrame />
        <SectionBar active={open} onPick={setOpen} />
      </div>

      <Sheet id={open} onClose={() => setOpen(null)} />
      <Overture onOpen={() => {}} />
    </div>
  )
}
