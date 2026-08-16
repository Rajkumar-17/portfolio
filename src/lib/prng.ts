/**
 * Tiny deterministic PRNG (mulberry32).
 *
 * Decorative scatter needs to be random-looking but *stable* — the same page
 * must place its runes identically on every render, otherwise React re-renders
 * would visibly shuffle the margins.
 */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Draw `count` items without replacement (partial Fisher–Yates).
 *
 * Picking each rune independently lets the same glyph land three times on one
 * page, which reads as a repeat rather than as writing. Drawing without
 * replacement keeps every visible rune distinct.
 */
export function pickDistinct<T>(rand: () => number, items: readonly T[], count: number): T[] {
  const pool = items.slice()
  const wanted = Math.min(count, pool.length)

  for (let i = 0; i < wanted; i += 1) {
    const j = i + Math.floor(rand() * (pool.length - i))
    const a = pool[i]
    const b = pool[j]
    if (a === undefined || b === undefined) continue
    pool[i] = b
    pool[j] = a
  }

  return pool.slice(0, wanted)
}

/** Numeric hash of a string, for turning ids into PRNG seeds. */
export function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}
