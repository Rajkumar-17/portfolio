import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import { GLYPH_VIEWBOX, glyphPaths } from '../../data/glyphs'
import { createRandom, hashString, pickDistinct } from '../../lib/prng'
import { Sigil } from '../fx/Sigil'

/* Geometry of the open book, in unscaled px. */
const PAGE_W = 208
const PAGE_H = 286
const SPINE_W = 10
const BOOK_W = PAGE_W * 2 + SPINE_W
/** Half-width shift that keeps the *closed* book optically centred. */
const CLOSED_SHIFT = -(PAGE_W + SPINE_W) / 2

/**
 * The emblem stamped on the front board — deliberately a plain, symmetrical
 * figure so it reads as tooled leather while the book is still mundane, then
 * lights up as a rune once the System gets hold of it.
 */
const COVER_EMBLEM = glyphPaths[6] ?? ''

interface Props {
  opened: boolean
  reducedMotion: boolean
  /** Scale applied to the whole assembly so it fits small screens. */
  scale?: number
}

interface WrittenPageProps {
  seed: string
  opened: boolean
  instant: boolean
  runeCount?: number
  lineCount?: number
}

/** Ruled lines + hand-written runes that appear on an opened page. */
function WrittenPage({ seed, opened, instant, runeCount = 5, lineCount = 7 }: WrittenPageProps) {
  const rand = createRandom(hashString(seed))
  const chosen = pickDistinct(rand, glyphPaths, runeCount)
  const runes = Array.from({ length: runeCount }, (_, i) => ({
    path: chosen[i] ?? glyphPaths[0] ?? '',
    x: 26 + rand() * 120,
    y: 30 + i * (240 / Math.max(runeCount, 1)) + rand() * 14,
    size: 22 + rand() * 16,
    rotate: -18 + rand() * 36,
    delay: 120 + i * 150,
  }))
  const lines = Array.from({ length: lineCount }, (_, i) => ({
    y: 40 + i * 34,
    w: 96 + rand() * 74,
    delay: 60 + i * 90,
  }))

  const write = (length: number, delay: number, duration: number): CSSProperties | undefined => {
    if (!opened) return { strokeDasharray: length, strokeDashoffset: length }
    if (instant) return undefined
    return {
      strokeDasharray: length,
      strokeDashoffset: length,
      animation: `grim-draw ${duration}ms cubic-bezier(0.3, 0.85, 0.35, 1) ${delay}ms forwards`,
    }
  }

  return (
    <svg
      viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
      width={PAGE_W}
      height={PAGE_H}
      className="absolute inset-0 text-mana"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" fill="none" strokeLinecap="round" opacity={0.5}>
        {lines.map((line, i) => (
          <path
            key={`l${i}`}
            d={`M24 ${line.y} H${24 + line.w}`}
            strokeWidth={1.4}
            opacity={0.42}
            style={write(line.w, line.delay, 520)}
          />
        ))}
      </g>
      <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {runes.map((rune, i) => (
          <g
            key={`r${i}`}
            transform={`translate(${rune.x.toFixed(1)} ${rune.y.toFixed(1)}) rotate(${rune.rotate.toFixed(1)}) scale(${(rune.size / 100).toFixed(3)}) translate(-50 -50)`}
          >
            <path
              d={rune.path}
              strokeWidth={7}
              opacity={0.85}
              style={write(340, rune.delay, 620)}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}

/**
 * The mundane book that becomes the grimoire.
 *
 * Everything is drawn with CSS gradients and inline SVG — no artwork is loaded
 * or reproduced. The front board swings open on a 3D hinge while the container
 * slides back to centre, which is what sells "a book opening" rather than "a
 * rectangle rotating".
 */
export function GrimoireBook({ opened, reducedMotion, scale = 1 }: Props) {
  const t = (duration: number, delay = 0) =>
    reducedMotion ? { duration: 0.28, delay: 0 } : { duration, delay, ease: [0.22, 0.9, 0.28, 1] as const }

  return (
    <motion.div
      className="relative"
      style={{ width: BOOK_W, height: PAGE_H, perspective: 1700, scale }}
      animate={{ x: opened ? 0 : CLOSED_SHIFT }}
      transition={t(1.05)}
    >
      {/* ---- Boards (the leather covers seen from inside, once open) ---- */}
      <motion.div
        aria-hidden="true"
        className="absolute rounded-l-[6px] rounded-r-[3px]"
        style={{
          left: -8,
          top: -8,
          width: PAGE_W + 14,
          height: PAGE_H + 16,
          background: 'linear-gradient(150deg,#2c1358,#150936 60%,#22104a)',
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.65)',
        }}
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={t(0.5, opened ? 0.12 : 0)}
      />
      <motion.div
        aria-hidden="true"
        className="absolute rounded-r-[6px] rounded-l-[3px]"
        style={{
          left: PAGE_W + SPINE_W - 6,
          top: -8,
          width: PAGE_W + 14,
          height: PAGE_H + 16,
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.65)',
        }}
        initial={false}
        animate={{
          background: opened
            ? 'linear-gradient(150deg,#2c1358,#150936 60%,#22104a)'
            : 'linear-gradient(150deg,#5b5044,#39322a 60%,#4a4137)',
        }}
        transition={t(0.9)}
      />

      {/* ---- Pages ---- */}
      <motion.div
        aria-hidden="true"
        className="absolute overflow-hidden"
        style={{
          left: 0,
          top: 0,
          width: PAGE_W,
          height: PAGE_H,
          background: 'linear-gradient(120deg,#161033,#0d0a22 70%)',
          boxShadow: 'inset -14px 0 26px -16px #000',
        }}
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={t(0.4, opened ? 0.3 : 0)}
      >
        <WrittenPage seed="intro-left" opened={opened} instant={reducedMotion} />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="absolute overflow-hidden"
        style={{
          left: PAGE_W + SPINE_W,
          top: 0,
          width: PAGE_W,
          height: PAGE_H,
          background: 'linear-gradient(240deg,#161033,#0d0a22 70%)',
          boxShadow: 'inset 14px 0 26px -16px #000',
        }}
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={t(0.4, opened ? 0.3 : 0)}
      >
        <WrittenPage
          seed="intro-right-runes"
          opened={opened}
          instant={reducedMotion}
          runeCount={3}
          lineCount={4}
        />
        {opened ? (
          <Sigil
            seed="intro-sigil"
            className="absolute left-1/2 top-1/2 h-[176px] w-[176px] -translate-x-1/2 -translate-y-1/2"
            draw={!reducedMotion}
            drawDuration={900}
            spin={!reducedMotion}
            glyphCount={9}
            tone="mana"
            opacity={0.95}
          />
        ) : null}
      </motion.div>

      {/* ---- Spine + the mana bleeding out of it ---- */}
      <div
        aria-hidden="true"
        className="absolute"
        style={{
          left: PAGE_W,
          top: -8,
          width: SPINE_W,
          height: PAGE_H + 16,
          background: 'linear-gradient(90deg,#0a0616,#241046 45%,#0a0616)',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute"
        style={{
          left: PAGE_W - 70,
          top: -30,
          width: SPINE_W + 140,
          height: PAGE_H + 60,
          background:
            'radial-gradient(ellipse 40% 62% at 50% 50%, rgba(168,85,247,0.85), rgba(109,40,217,0.25) 45%, transparent 72%)',
          filter: 'blur(10px)',
          mixBlendMode: 'screen',
        }}
        initial={false}
        animate={{ opacity: opened ? 1 : 0, scale: opened ? 1 : 0.6 }}
        transition={t(0.85, opened ? 0.1 : 0)}
      />

      {/* ---- Page block peeking out of the closed book's fore-edge ---- */}
      <motion.div
        aria-hidden="true"
        className="absolute rounded-r-[2px]"
        style={{
          left: PAGE_W * 2 + SPINE_W + 8,
          top: -2,
          width: 7,
          height: PAGE_H + 4,
          background:
            'repeating-linear-gradient(180deg, rgba(216,208,190,0.85) 0 1px, rgba(140,132,116,0.7) 1px 3px)',
          boxShadow: '2px 0 8px rgba(0,0,0,0.5)',
        }}
        initial={false}
        animate={{ opacity: opened ? 0 : 1 }}
        transition={t(0.4)}
      />

      {/* ---- The front board, on its hinge ---- */}
      <motion.div
        aria-hidden="true"
        className="absolute rounded-r-[6px] rounded-l-[3px]"
        style={{
          left: PAGE_W + SPINE_W - 6,
          top: -8,
          width: PAGE_W + 14,
          height: PAGE_H + 16,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
        }}
        initial={false}
        animate={{ rotateY: opened ? -172 : 0 }}
        transition={t(1.15)}
      >
        {/* Outward face — dull leather that bleeds to violet */}
        <div
          className="absolute inset-0 overflow-hidden rounded-r-[6px] rounded-l-[3px]"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(150deg,#6b5f50,#3d352b 55%,#544a3d)' }}
          />
          <motion.div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(150deg,#401c7d,#190a3a 55%,#2e1257)' }}
            initial={false}
            animate={{ opacity: opened ? 1 : 0 }}
            transition={t(0.8)}
          />
          {/* Embossed frame — plain when mundane, lit when arcane */}
          <motion.div
            className="absolute inset-[14px] rounded-[2px] border"
            initial={false}
            animate={{
              borderColor: opened ? 'rgba(168,85,247,0.75)' : 'rgba(255,255,255,0.09)',
              boxShadow: opened ? '0 0 22px -4px rgba(168,85,247,0.8)' : '0 0 0 rgba(0,0,0,0)',
            }}
            transition={t(0.8)}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2"
            initial={false}
            animate={{ opacity: opened ? 0.9 : 0.16 }}
            transition={t(0.8)}
          >
            <svg viewBox={GLYPH_VIEWBOX} className="h-full w-full" aria-hidden="true" focusable="false">
              <motion.path
                d={COVER_EMBLEM}
                fill="none"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{ stroke: opened ? '#F0ABFC' : '#8a7f6d' }}
                transition={t(0.8)}
              />
            </svg>
          </motion.div>
          {/* Leather grain */}
          <div
            className="absolute inset-0 opacity-25 mix-blend-overlay"
            style={{ backgroundImage: 'var(--noise)' }}
          />
        </div>

        {/*
          Inward face — the endpaper you see once it has swung open. Once the
          board lies flat this *is* the left-hand page, so the handwriting has
          to happen here rather than on the leaf hidden underneath it.
        */}
        <div
          className="absolute inset-0 overflow-hidden rounded-l-[6px] rounded-r-[3px]"
          style={{
            transform: 'rotateY(180deg)',
            backfaceVisibility: 'hidden',
            background: 'linear-gradient(150deg,#1b0f3d,#120a2c 60%,#191040)',
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.6)',
          }}
        >
          <div className="absolute left-[7px] top-[8px]" style={{ width: PAGE_W, height: PAGE_H }}>
            <WrittenPage seed="intro-endpaper" opened={opened} instant={reducedMotion} runeCount={5} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export const BOOK_DIMENSIONS = { width: BOOK_W, height: PAGE_H } as const
