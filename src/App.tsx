import { AnimatePresence } from 'framer-motion'
import { useCallback, useState } from 'react'
import { SoundProvider } from './audio/SoundProvider'
import { BookShell } from './book/BookShell'
import { ManaParticles } from './components/fx/ManaParticles'
import { IntroSequence } from './components/intro/IntroSequence'
import { ToastProvider } from './components/system/ToastProvider'
import { SeoRoutes } from './seo/SeoRoutes'

const INTRO_FLAG = 'grimoire:intro-seen'

function introAlreadySeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_FLAG) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const [introDone, setIntroDone] = useState<boolean>(introAlreadySeen)

  const completeIntro = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_FLAG, '1')
    } catch {
      /* storage disabled — the intro simply replays next session */
    }
    setIntroDone(true)
  }, [])

  return (
    <SoundProvider>
      <ToastProvider>
        <SeoRoutes />
        <ManaParticles />

        <a
          href="#grimoire-main"
          className="sr-only z-[120] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:border focus:border-mana focus:bg-abyss focus:px-4 focus:py-2 focus:font-system focus:text-sm focus:uppercase focus:tracking-widest focus:text-white"
        >
          Skip to the grimoire
        </a>

        <BookShell introDone={introDone} />

        <AnimatePresence>
          {introDone ? null : <IntroSequence key="intro" onComplete={completeIntro} />}
        </AnimatePresence>
      </ToastProvider>
    </SoundProvider>
  )
}
