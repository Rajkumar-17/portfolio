# Rajkumar Gehlot — Portfolio

A responsive, accessible React + TypeScript portfolio for a backend/full-stack
engineer focused on production systems and applied AI.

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
when the owner supplies an updated public résumé. No new dependencies or
backend services are required.
