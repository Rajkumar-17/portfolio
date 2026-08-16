# The Hunter's Grimoire

Personal portfolio of **Rajkumar Gehlot** — AI-Enabled Full-Stack Developer, Jaipur — built as an
interactive magical book. Twelve leaves, each its own deep-linkable route, wrapped in a
Solo-Leveling-inspired System UI.

Everything visual is original and generated in-browser: the runes, sigils, ember field, leather
boards and OG image are CSS/SVG/canvas. No third-party artwork is downloaded or embedded.

## Stack

| Concern | Choice |
| --- | --- |
| Build | Vite 6 + React 18 + TypeScript (strict) |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens) |
| Motion | Framer Motion |
| Page turn | `react-pageflip` (StPageFlip) |
| Routing | `react-router-dom` v6 |
| Icons | `lucide-react` |
| Head tags | `react-helmet-async` |
| Audio | Web Audio API — synthesised, no sample files, muted by default |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build
npm run preview    # serve dist/ locally
npm run typecheck  # types only
npm run lint       # oxlint
```

## Configuration

One optional environment variable. Copy `.env.example` to `.env.local` if you want the contact form:

```bash
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxxx
```

When it is absent the form is not rendered at all and the contact page shows only the direct
mail / phone / GitHub / résumé links.

## Content

**All copy lives in [`src/data/content.ts`](src/data/content.ts).** Pages read from it; there are no
hardcoded strings in JSX. That file also owns the page registry — folio order, routes, labels, SEO
titles and descriptions, and the System toast lines. To add a project:

1. Append a `Raid` to `raids`.
2. Append a matching `PageMeta` to `pages` where you want the leaf to sit.
3. Add the id to `pageComponents` in [`src/book/pageComponents.tsx`](src/book/pageComponents.tsx).

Design tokens are mirrored in [`src/theme.ts`](src/theme.ts) (for canvas/SVG/meta) and the `@theme`
block in [`src/index.css`](src/index.css) (for Tailwind classes). Change both together.

## How the book works

- All twelve leaves are mounted at once — StPageFlip needs the DOM nodes to animate between them.
- The router is the source of truth. Navigating (arrows, keyboard, Quick Travel, browser
  back/forward) changes the URL; an effect turns the book to the matching leaf.
- A reader-driven turn (drag, swipe, corner curl) fires `onFlip`, which pushes the new URL.
- On desktop the leaves are grouped `[1] [2,3] [4,5] … [12]`. A deep link to a right-hand leaf turns
  to its spread and keeps its own URL, so `/raid/lms` always resolves to page 6.
- Below 768px the book remounts in portrait mode: one leaf, swipe to turn.

Two dependency quirks are worked around deliberately, and both are commented at the call site:
`main.tsx` omits `StrictMode` (react-pageflip's ref collection can't survive a double mount), and
`BookShell` memoises its children (react-pageflip rebuilds the whole book whenever the children array
is a new reference).

## Accessibility & motion

- `prefers-reduced-motion` disables the ember canvas, replaces the page curl with a cross-fade, and
  collapses the intro to its final state.
- Full keyboard support: `←` / `→` turn pages, `Esc` closes modals, Quick Travel traps focus and
  restores it on close.
- Skip link, semantic landmarks, visible purple focus rings, and a single `<h1>` per route (inactive
  leaves demote to `<h2>`).
- Sound is off by default and only ever synthesised after the user unmutes.

## Deploying to Vercel

`vercel.json` already contains the SPA rewrite, so deep links like `/raid/lms` resolve on refresh.

```bash
# 1. Create the repo on GitHub (via the CLI, or make an empty one in the UI)
gh repo create hunters-grimoire --public --source=. --remote=origin --push

# …or, without the gh CLI:
git remote add origin https://github.com/Rajkumar-17/hunters-grimoire.git
git branch -M main
git push -u origin main

# 2. Deploy
npm i -g vercel
vercel            # link the project, accept the detected Vite preset
vercel --prod
```

Or import the repo at <https://vercel.com/new> — the Vite preset is detected automatically
(`npm run build`, output `dist`). If you use the contact form, add `VITE_FORMSPREE_ENDPOINT` under
**Settings → Environment Variables** and redeploy.

After the domain is live, update `SITE.url` in `src/theme.ts` and the `Sitemap:` line in
`public/robots.txt` so canonical URLs, OG tags and the sitemap point at the real host.

## Before you publish

- Replace `public/resume.pdf` — the committed file is a text placeholder.
- Swap `SITE.url` for your production domain (see above).
