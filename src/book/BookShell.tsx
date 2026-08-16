import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSound } from '../audio/SoundProvider'
import { disturbParticles } from '../components/fx/ManaParticles'
import { useToast } from '../components/system/ToastProvider'
import { TOTAL_PAGES, pages } from '../data/content'
import { useIsCompact } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { PAGE_RATIO } from '../theme'
import { BookChrome } from './BookChrome'
import { BookContext } from './BookContext'
import type { BookApi } from './BookContext'
import { BookPage } from './BookPage'
import { QuickTravel } from './QuickTravel'
import type { FlipBookHandle, FlipEvent, StateEvent } from './flipTypes'
import { indexForPath, nextIndex, prevIndex, spreadContains } from './navigation'
import { pageComponents } from './pageComponents'
import { useBookFrame } from './useBookFrame'

interface Props {
  introDone: boolean
}

/** Base ratio handed to StPageFlip — only the proportion matters, not the units. */
const RATIO_BASE = { width: 720, height: Math.round(720 / PAGE_RATIO) }

export function BookShell({ introDone }: Props) {
  const location = useLocation()
  const navigate = useNavigate()
  const compact = useIsCompact()
  const reducedMotion = usePrefersReducedMotion()
  const frame = useBookFrame(compact)
  const { play } = useSound()
  const { notify } = useToast()

  const activeIndex = useMemo(() => indexForPath(location.pathname), [location.pathname])
  const activePage = pages[activeIndex] ?? pages[0]
  const bookRef = useRef<FlipBookHandle | null>(null)
  const [quickTravelOpen, setQuickTravelOpen] = useState(false)
  const [turning, setTurning] = useState(false)

  /**
   * react-pageflip binds StPageFlip's event handlers exactly once (its effect
   * only reruns when the *number* of children changes), so anything the
   * handlers read has to come from a ref or it will be frozen at mount.
   */
  const live = useRef({ activeIndex, compact, navigate, play })
  live.current = { activeIndex, compact, navigate, play }

  /* ---------------------------------------------------------------- *
   *  Route → book
   * ---------------------------------------------------------------- */
  useEffect(() => {
    const flip = bookRef.current?.pageFlip()
    if (!flip) return
    if (spreadContains(flip.getCurrentPageIndex(), activeIndex, compact)) return

    flip.flip(activeIndex)
    // If the corner guard rejected the animated turn, jump instead of stalling.
    if (flip.getState() === 'read') flip.turnToPage(activeIndex)
  }, [activeIndex, compact])

  /* Keep StPageFlip's geometry in step with our frame after a resize. */
  useEffect(() => {
    bookRef.current?.pageFlip()?.update()
  }, [frame.width, frame.height])

  /* ---------------------------------------------------------------- *
   *  Book → route
   * ---------------------------------------------------------------- */
  const handleFlip = useCallback((event: FlipEvent) => {
    const { activeIndex: current, compact: isCompact, navigate: go, play: playSound } = live.current
    const landed = event.data

    playSound('pageTurn')
    disturbParticles(landed >= current ? 1 : -1)

    // A programmatic turn or a deep link to the right-hand leaf is already
    // correct — only a reader-driven turn needs the URL moved.
    if (spreadContains(landed, current, isCompact)) return

    const target = pages[landed]
    if (target) go(target.path)
  }, [])

  const handleStateChange = useCallback((event: StateEvent) => {
    setTurning(event.data !== 'read')
  }, [])

  /* ---------------------------------------------------------------- *
   *  Navigation API
   * ---------------------------------------------------------------- */
  const goTo = useCallback(
    (index: number) => {
      const target = pages[index]
      if (target) navigate(target.path)
    },
    [navigate],
  )

  const forward = nextIndex(activeIndex, compact)
  const backward = prevIndex(activeIndex, compact)

  const next = useCallback(() => {
    if (forward !== null) goTo(forward)
  }, [forward, goTo])

  const prev = useCallback(() => {
    if (backward !== null) goTo(backward)
  }, [backward, goTo])

  /* ---------------------------------------------------------------- *
   *  Keyboard
   * ---------------------------------------------------------------- */
  useEffect(() => {
    if (!introDone || quickTravelOpen) return

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        prev()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [introDone, next, prev, quickTravelOpen])

  /* ---------------------------------------------------------------- *
   *  System notification on first arrival at a page
   * ---------------------------------------------------------------- */
  useEffect(() => {
    if (!introDone || !activePage?.toast) return
    const timer = window.setTimeout(() => notify(activePage.toast ?? '', activePage.id), 650)
    return () => window.clearTimeout(timer)
  }, [activePage, introDone, notify])

  /**
   * The leaves are built once and never rebuilt.
   *
   * react-pageflip re-clones its children (and tears down StPageFlip's DOM via
   * `updateFromHtml`) on every render where `props.children` is a new array, so
   * an inline `.map()` here would rebuild the whole book on each page turn.
   * Pages take no props and read the current page from BookContext instead,
   * which reaches them through context even though this subtree never re-renders.
   */
  const leaves = useMemo(
    () =>
      pages.map((page, index) => {
        const PageBody = pageComponents[page.id]
        return (
          <BookPage key={page.id} meta={page} hard={index === 0 || index === TOTAL_PAGES - 1}>
            <PageBody />
          </BookPage>
        )
      }),
    [],
  )

  const api = useMemo<BookApi | null>(() => {
    if (!activePage) return null
    return {
      activeIndex,
      activeId: activePage.id,
      activePage,
      compact,
      goTo,
      next,
      prev,
      canPrev: backward !== null,
      canNext: forward !== null,
    }
  }, [activeIndex, activePage, backward, compact, forward, goTo, next, prev])

  if (!api) return null

  return (
    <BookContext.Provider value={api}>
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <main
          id="grimoire-main"
          className="flex flex-1 items-center justify-center px-2 pb-[5.5rem] pt-14 sm:px-7 sm:pb-24 sm:pt-16"
        >
          <div
            className="relative"
            style={{ width: frame.width, height: frame.height }}
          >
            {/*
              Leather boards behind the leaves. They also fill the empty half of
              the frame on the cover and back cover, where StPageFlip shows a
              single hard page — without them that half reads as a hole.
            */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1.5 -inset-y-2 z-0 rounded-[3px] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.95),inset_0_0_60px_rgba(0,0,0,0.55)]"
              style={{ background: 'linear-gradient(150deg,#2c1358,#150936 62%,#22104a)' }}
            />

            {/* Spine shadow, only meaningful on the two-page spread */}
            {compact ? null : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-14 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.72)_38%,rgba(0,0,0,0.85)_50%,rgba(0,0,0,0.72)_62%,transparent)]"
              />
            )}

            {/* Mana trail along the turning edge */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-1/2 z-30 w-24 -translate-x-1/2 bg-[radial-gradient(ellipse_40%_60%_at_50%_50%,rgba(168,85,247,0.55),transparent_70%)] blur-md transition-opacity duration-300 ${
                turning && !reducedMotion ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <HTMLFlipBook
              key={`${compact ? 'compact' : 'wide'}-${reducedMotion ? 'rm' : 'full'}`}
              ref={bookRef}
              className={`grim-book relative z-10 ${reducedMotion ? 'rm-crossfade' : ''}`}
              style={{ width: '100%', height: '100%' }}
              width={RATIO_BASE.width}
              height={RATIO_BASE.height}
              size="stretch"
              minWidth={compact ? 420 : 300}
              maxWidth={1400}
              minHeight={300}
              maxHeight={2000}
              startPage={activeIndex}
              drawShadow={!reducedMotion}
              flippingTime={reducedMotion ? 180 : 820}
              usePortrait={compact}
              startZIndex={0}
              autoSize={false}
              maxShadowOpacity={0.55}
              showCover
              mobileScrollSupport
              clickEventForward
              useMouseEvents
              swipeDistance={30}
              showPageCorners={!reducedMotion}
              disableFlipByClick
              onFlip={handleFlip}
              onChangeState={handleStateChange}
            >
              {leaves}
            </HTMLFlipBook>
          </div>
        </main>
      </div>

      <BookChrome onOpenQuickTravel={() => setQuickTravelOpen(true)} />
      <QuickTravel open={quickTravelOpen} onClose={() => setQuickTravelOpen(false)} />
    </BookContext.Provider>
  )
}
