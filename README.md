# Rajkumar Gehlot — Portfolio

A responsive, accessible React + TypeScript portfolio for a backend/full-stack
engineer focused on production systems and applied AI.

## Interactive city

The default view is an original low-poly 3D desert city. Explore it with a
rover using WASD, arrow keys, touch directional controls, tap-to-move, or the
district map. The four landmarks reveal Projects, Experience, Skills, and
Contact. Each district links to the corresponding classic portfolio section.

Three.js is lazy-loaded, static geometry is instanced, shadows and device-pixel
ratio are bounded, and the rendering loop pauses off-screen or in background
tabs. Reduced-motion preferences default to the classic portfolio, and a
WebGL fallback keeps contact information and every case study available.

The accessible classic view remains available at `?view=classic`.

## Design

The studio layout replaces the old CRT intro and sticky rail with a readable
hero, an interactive illustrative system diagram, a project library with filters
and expandable case studies, an experience timeline, a technical toolkit and
contact links. Dark/light themes persist locally; reduced-motion preferences are
respected. Project descriptions and links are backed by the existing portfolio
and public repositories; internal projects remain marked private.

## Development

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

The Vite app deploys to Vercel using the existing configuration. Update
`src/data/content.ts` when project facts change and replace `public/resume.pdf`
when the owner supplies an updated public résumé. Three.js runs entirely client-side; no additional backend services are needed.
