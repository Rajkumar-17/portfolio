import { ChevronLeft, ChevronRight, LayoutGrid, Volume2, VolumeX } from 'lucide-react'
import { useSound } from '../audio/SoundProvider'
import { RankBadge } from '../components/system/RankBadge'
import { TOTAL_PAGES, hunter } from '../data/content'
import { useBook } from './BookContext'

interface Props {
  onOpenQuickTravel: () => void
}

const controlClass =
  'inline-flex items-center justify-center gap-2 border border-mana/35 bg-abyss/70 text-parchment backdrop-blur-sm transition-all duration-200 hover:border-mana hover:text-white hover:shadow-[0_0_22px_-6px_rgba(168,85,247,0.9)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-mana/35 disabled:hover:text-parchment disabled:hover:shadow-none'

/** Persistent UI outside the book: rank, page indicator, arrows, mute, travel. */
export function BookChrome({ onOpenQuickTravel }: Props) {
  const { activePage, next, prev, canNext, canPrev } = useBook()
  const { muted, toggleMuted } = useSound()

  return (
    <>
      {/* Top-left: hunter rank */}
      <div className="pointer-events-none fixed left-3 top-3 z-40 sm:left-5 sm:top-5">
        <div className="pointer-events-auto flex items-center gap-2 border border-gold/30 bg-abyss/70 px-2.5 py-1.5 backdrop-blur-sm">
          <RankBadge rank={hunter.rank} size="sm" pulse label={`${hunter.rank}-Rank`} />
        </div>
      </div>

      {/* Bottom-centre: page indicator + arrows */}
      <nav
        aria-label="Book pages"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:gap-3"
      >
        <button
          type="button"
          onClick={prev}
          disabled={!canPrev}
          aria-label="Previous page"
          className={`${controlClass} h-10 w-10`}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <p
          aria-live="polite"
          className="min-w-[9.5rem] border border-arcane/30 bg-abyss/70 px-3 py-2 text-center font-system text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-arcane backdrop-blur-sm sm:min-w-[12rem] sm:text-xs"
        >
          Page {String(activePage.folio).padStart(2, '0')} / {TOTAL_PAGES}
          <span className="mt-0.5 block truncate text-[0.62rem] tracking-[0.16em] text-parchment/60">
            {activePage.label}
          </span>
        </p>

        <button
          type="button"
          onClick={next}
          disabled={!canNext}
          aria-label="Next page"
          className={`${controlClass} h-10 w-10`}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>

      {/* Bottom-right: mute + quick travel */}
      <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-50 flex flex-col gap-2 sm:right-5 sm:flex-row">
        <button
          type="button"
          onClick={toggleMuted}
          aria-pressed={!muted}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          className={`${controlClass} h-10 w-10`}
        >
          {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onOpenQuickTravel}
          aria-haspopup="dialog"
          className={`${controlClass} h-10 gap-2 px-3 font-system text-[0.68rem] font-bold uppercase tracking-[0.2em]`}
        >
          <LayoutGrid size={15} aria-hidden="true" />
          <span className="hidden sm:inline">Quick Travel</span>
        </button>
      </div>
    </>
  )
}
