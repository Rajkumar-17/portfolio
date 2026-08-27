# Rajkumar Gehlot — Portfolio

Personal site for Rajkumar Gehlot: full-stack engineer, game developer, 3D artist. Jaipur, India.

One scrolling page, four sections, no framework beyond React and Vite.

## Structure

```
src/
  App.tsx              the whole page — Overture + Nav + four sections
  intro/Overture.tsx   the opening curtain (name, roles, location)
  site/Nav.tsx         sticky header with anchor links
  site/Hero.tsx        name, roles, proposition, three calls to action
  site/Work.tsx        nine projects — headline and stack, one row each
  site/Skills.tsx      the toolset, grouped
  site/Contact.tsx     email, phone, GitHub, résumé
  data/content.ts      every word on the site
  index.css            colour tokens and the handful of base rules
```

## The opening curtain

`Overture` covers the page for 2.6 seconds with the name, roles and location, then lifts. The page
underneath is fully rendered the entire time — nothing is being waited on, so it is a curtain and
not a loading screen. Click, <kbd>Enter</kbd> or <kbd>Esc</kbd> skips it, and under
`prefers-reduced-motion: reduce` it never shows at all.

## Why it looks like this

- **The first paint is plain text.** Name, roles, location, availability and the value proposition
  carry no animation gating them. Visual-appeal judgements land in around 50ms and recruiters
  average ~7.4s on a first scan, so nothing important waits on a reveal.
- **No live 3D.** three.js costs ~87KB gzipped before a single model loads, and GitHub has
  thousands of near-identical tutorial-derived "3D developer portfolios". For someone who actually
  models, shipping generic tutorial 3D reads as following rather than authoring.
- **Deliberately avoided:** dark-mode-plus-neon, "Hi, I'm X", terminal/CLI portfolios, particle
  constellations, matrix rain, tech-stack logo walls, skill percentage bars, certificate grids,
  GitHub contribution graphs, custom cursors, scroll-jacking, bento grids, glassmorphism, sound
  gates, percentage preloaders, and "ask my AI about my resume" widgets.

## Content

All copy lives in `src/data/content.ts`. Components read from it and hardcode nothing.
Everything in it comes from `resume-2025.pdf` or the public GitHub account — nothing is invented.

`content.ts` also holds `eras`, `about` and `threeD`, which the current four-section page does not
render. They are kept so those sections can be added back without rewriting the copy. The same
applies to the `NEEDS_URL` entries — `linkedin`, `behance` and `cgtrader` — which nothing links to
at the moment.

Worth replacing: `public/resume.pdf` whenever the resume is updated.

## Commands

```sh
npm run dev        # vite dev server
npm run typecheck  # tsc -b
npm run build      # typecheck, then production build to dist/
npm run preview    # serve dist/
```
