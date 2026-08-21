# Rajkumar Gehlot — Portfolio

Personal site for Rajkumar Gehlot: full-stack engineer, game developer, 3D artist. Jaipur, India.

## The idea: viewport shading

Every Blender user knows the shading spheres in the top-right of the viewport. This site has that
control, and it genuinely works — the whole page renders in one of two modes:

- **Rendered** — lit, warm, full colour. The default.
- **Wireframe** — unlit. Hairlines, no fills, quad diagonals, corner vertices exposed. The name in
  the hero stays a pure outline, because an unlit viewport has nothing to fill it with.

Toggle it with the control in the header or by pressing <kbd>Z</kbd>, the same key Blender uses.
The choice is persisted.

It is implemented as a `data-shading` attribute on `<html>`. Every colour in the system is an
indirection through a CSS custom property, so flipping the attribute re-skins the entire site
without re-rendering a single React component.

## Why it looks like this

The design follows a research pass on what actually earns a recruiter's contact, and what has
become invisible through overuse.

- **The first paint is plain text.** Name, roles, location, availability and the value proposition
  are all in the initial HTML with no animation gating them. Visual-appeal judgements land in
  around 50ms and recruiters average ~7.4s on a first scan, so nothing important waits on a reveal.
- **Every project says what he personally did.** The single most common reason a good portfolio
  gets passed over is that the reviewer cannot tell the candidate's actual contribution. Each
  project carries numbered leader-line callouts under a "Responsible for" heading, in first person.
  Never "we".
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

### Links still needed

Three URLs are not in the resume and are marked `NEEDS_URL` in `src/data/content.ts`. Until they
are filled in, the UI shows a visible "Link pending" state rather than linking nowhere:

```ts
linkedin: NEEDS_URL,   // LinkedIn profile
behance:  NEEDS_URL,   // Blender portfolio
cgtrader: NEEDS_URL,   // the 2 published models
```

Replace each `NEEDS_URL` with the URL string. Nothing else needs changing.

Also worth replacing: `public/resume.pdf` whenever the resume is updated.

## Stack

Vite · React 18 · TypeScript · Tailwind v4 · Framer Motion · lucide-react

## Commands

```bash
npm install
npm run dev        # dev server
npm run build      # typecheck + production build
npm run preview    # serve the build
npm run typecheck  # tsc only
```

## Payload

| Asset | Raw | Gzip |
|---|---:|---:|
| JS | 314 KB | **101 KB** |
| CSS | 30 KB | **6.6 KB** |
| HTML | 2.3 KB | 1.0 KB |

React and Framer Motion account for nearly all of the JS. Well under the ~646 KB median for
mobile pages, though a motion-library-free build would land considerably lower.

## Accessibility

- Skip link, semantic landmarks, visible focus rings on every interactive element.
- Every motion primitive checks `prefers-reduced-motion` and renders its final state instead of
  animating; a global CSS guard also collapses transition and animation durations.
- The hero name is duplicated as a visually-hidden `<h1>` so the outline/fill layers never reach
  assistive tech.
- All ornament SVG is `aria-hidden`.

## Deployment

Static build, deploys free to Vercel as-is (`vercel.json` handles SPA rewrites). Netlify,
Cloudflare Pages and GitHub Pages all work equally well.
