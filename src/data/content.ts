/**
 * Every word on the site lives here. Components read from this file only.
 *
 * Sources of truth: resume-2025.pdf and the public GitHub account. Nothing in
 * this file is invented — placeholders that need the owner's input are marked
 * with NEEDS_URL and surface visibly in the UI rather than linking nowhere.
 */

export const NEEDS_URL = null

export const profile = {
  name: 'Rajkumar Gehlot',
  /** The headline title. What a recruiter screens on. */
  title: 'Software Development Engineer',
  /** The range underneath it — secondary to the title, never competing with it. */
  roles: ['Backend systems', 'Unity games', 'Blender 3D'],
  location: 'Jaipur, India',
  /** The value proposition. One breath, concrete nouns, no adjectives. */
  proposition:
    'I ship production backends — Node, Postgres, Redis, BullMQ — for a lending platform handling KYC, payments and document pipelines. I also build games in Unity and model in Blender.',
  email: 'rajkumargehlot1212000@gmail.com',
  phone: '+91 8769608413',
  phoneHref: 'tel:+918769608413',
  github: 'https://github.com/Rajkumar-17',
  githubHandle: 'Rajkumar-17',
  linkedin: NEEDS_URL as string | null,
  behance: NEEDS_URL as string | null,
  cgtrader: NEEDS_URL as string | null,
  resume: '/resume.pdf',
  responseTime: 'Replies within a day',
} as const

/** Drawing-sheet register. Doubles as navigation and as the title-block readout. */
export const sheets = [
  { id: 'title', no: '01', name: 'Title' },
  { id: 'work', no: '02', name: 'Selected Work' },
  { id: 'eras', no: '03', name: 'Three Eras' },
  { id: 'stack', no: '04', name: 'Toolset' },
  { id: 'about', no: '05', name: 'About' },
  { id: 'contact', no: '06', name: 'Contact' },
] as const

export const currentRole = {
  title: 'Senior Software Developer',
  company: 'Ascend Capital',
  place: 'Jaipur',
  period: 'Mar 2024 — Aug 2026',
  note: 'Six systems in production, serving field staff, dealers, HR and finance.',
} as const

export type Callout = {
  /** Short label on the leader line — the thing he was responsible for. */
  label: string
  detail: string
}

export type Project = {
  id: string
  no: string
  name: string
  kind: string
  context: 'Ascend Capital' | 'Personal' | 'Open source'
  era: 'code' | 'ai' | 'paper'
  /** One line a recruiter can read in under two seconds. */
  headline: string
  /** Leader-line callouts. First-person contribution, never "we". */
  callouts: Callout[]
  stack: string[]
  href?: string | null
  hrefLabel?: string
  privateWork?: boolean
  /** Position on the world map, in percent of the canvas. */
  map: { x: number; y: number }
}

export const projects: Project[] = [
  {
    id: 'lms',
    map: { x: 9, y: 64 },
    no: 'P-01',
    name: 'Loan Management System',
    kind: 'Core lending platform',
    context: 'Ascend Capital',
    era: 'ai',
    headline:
      'The platform the whole business runs on — third-party lending integrations, OCR document pipelines, and the query work that keeps it fast.',
    callouts: [
      {
        label: 'Third-party integrations',
        detail:
          'Integrated KYC, payments and vehicle-tracking APIs to support business-critical loan workflows across the platform.',
      },
      {
        label: 'Query & endpoint performance',
        detail:
          'Optimized SQL queries, reporting endpoints and data-access logic for backend performance, operational reliability and API response consistency.',
      },
      {
        label: 'OCR + AI verification',
        detail:
          'Built OCR-based document parsing and AI-assisted verification workflows to extract document data and cut manual review effort in internal processing.',
      },
      {
        label: 'Scheduled automation',
        detail:
          'Automated recurring internal processes, scheduled jobs and operational alerts through cron jobs and backend schedulers.',
      },
      {
        label: 'Production ownership',
        detail:
          'Resolved production issues, shipped hotfixes and ran deployments over Git, Bitbucket, SmartGit and SSH-based release processes.',
      },
    ],
    stack: ['Node.js', 'PostgreSQL', 'OCR', 'KYC APIs', 'Cron / Schedulers'],
    privateWork: true,
  },
  {
    id: 'task-management',
    map: { x: 22, y: 34 },
    no: 'P-02',
    name: 'Task Management Platform',
    kind: 'Open-source backend',
    context: 'Open source',
    era: 'code',
    headline:
      'A collaborative task and scheduling backend built from scratch — queued reminders, refresh-token auth, migrations, containerised, tested.',
    callouts: [
      {
        label: 'Queued reminders',
        detail:
          'BullMQ over Redis drives reminders and notifications, so scheduling work never blocks a request.',
      },
      {
        label: 'Auth',
        detail: 'JWT access tokens with refresh-token rotation, roles seeded through migrations.',
      },
      {
        label: 'Data model',
        detail:
          'Workspaces, projects, tasks and nested subtasks on PostgreSQL, schema managed by Sequelize migrations.',
      },
      {
        label: 'Shipped properly',
        detail: 'Dockerfile, Jest test suite, ESLint, seed scripts and written docs.',
      },
    ],
    stack: ['Node.js', 'Express', 'PostgreSQL', 'Sequelize', 'Redis', 'BullMQ', 'Docker', 'Jest'],
    href: 'https://github.com/Rajkumar-17/task_management',
    hrefLabel: 'Read the source',
  },
  {
    id: 'monster-chase',
    map: { x: 34, y: 70 },
    no: 'P-03',
    name: 'Monster Chase',
    kind: 'Unity game — shipped Android build',
    context: 'Personal',
    era: 'paper',
    headline:
      'A chase game built in Unity and shipped as a playable Android build. Gameplay systems written in C# from the ground up.',
    callouts: [
      {
        label: 'Game loop',
        detail:
          'GameManager drives state across the main-menu and gameplay scenes; GameplayUI keeps the HUD in sync with score and run state.',
      },
      {
        label: 'Chase behaviour',
        detail: 'Monster pursuit logic and pickup collection written as discrete C# components.',
      },
      {
        label: 'Camera',
        detail: 'Custom follow camera tracking the player through the level.',
      },
      {
        label: 'Shipped',
        detail: 'Built and exported to a working .apk — not a prototype left in the editor.',
      },
    ],
    stack: ['Unity', 'C#', 'Android build', 'Animations', 'Prefabs'],
    href: 'https://github.com/Rajkumar-17/UNITY',
    hrefLabel: 'Source + .apk',
  },
  {
    id: 'ascend-staff',
    map: { x: 46, y: 38 },
    no: 'P-04',
    name: 'Ascend Staff',
    kind: 'Field operations platform',
    context: 'Ascend Capital',
    era: 'code',
    headline:
      'The app field and internal teams run their day on — attendance, collections, dealer onboarding, live location.',
    callouts: [
      {
        label: 'Operations workflows',
        detail:
          'Built features for attendance, staff tracking, loan creation, collections, dealer onboarding and issue management.',
      },
      {
        label: 'Geofencing & tracking',
        detail:
          'Worked on geofencing and foreground staff location tracking to give operations real visibility on the field.',
      },
      {
        label: 'Notifications',
        detail: 'Application notifications tied to workflow state so nothing stalls unseen.',
      },
    ],
    stack: ['React Native', 'Node.js', 'Geofencing', 'Push notifications'],
    privateWork: true,
  },
  {
    id: 'authenticator',
    map: { x: 57, y: 68 },
    no: 'P-05',
    name: 'Authenticator Server',
    kind: 'Authentication microservice',
    context: 'Ascend Capital',
    era: 'code',
    headline:
      'The service every internal system authenticates against — hardened to clear security-certificate review.',
    callouts: [
      {
        label: 'Access control',
        detail:
          'Backend authentication logic and service integrations using IP-based controls and token-based authentication.',
      },
      {
        label: 'Compliance',
        detail:
          'Resolved security and compliance findings to support security-certificate readiness for internal and production environments.',
      },
    ],
    stack: ['Microservices', 'Token auth', 'IP allow-listing', 'Redis'],
    privateWork: true,
  },
  {
    id: 'hr-portal',
    map: { x: 68, y: 33 },
    no: 'P-06',
    name: 'HR Portal',
    kind: 'Internal recruitment platform',
    context: 'Ascend Capital',
    era: 'ai',
    headline:
      'Built end to end: job creation, automated résumé parsing, and candidates mapped to the openings that fit.',
    callouts: [
      {
        label: 'Built the portal',
        detail:
          'The HR team manages job creation, résumé parsing and candidate creation mapped to relevant openings.',
      },
      {
        label: 'Résumé parsing',
        detail:
          'Document-extraction features that pull candidate data out of résumés and cut manual entry.',
      },
      {
        label: 'Centralised workflow',
        detail: 'Designed the recruitment flow so hiring operations run in one place.',
      },
    ],
    stack: ['Node.js', 'PostgreSQL', 'Document extraction', 'Résumé parsing'],
    privateWork: true,
  },
  {
    id: 'partners-web',
    map: { x: 78, y: 64 },
    no: 'P-07',
    name: 'Partners Web / EV-Cred',
    kind: 'Dealer platform',
    context: 'Ascend Capital',
    era: 'code',
    headline:
      'The dealer-facing side — partners track loan progress and upload the documents that unblock disbursal.',
    callouts: [
      {
        label: 'Dealer workflows',
        detail:
          'Loan-progress tracking and document upload for RC files and PDD clearance documents.',
      },
      {
        label: 'Process handling',
        detail:
          'Improved document submission, loan visibility and dealer-side handling across operational stages.',
      },
    ],
    stack: ['React', 'Redux', 'Node.js', 'Document upload'],
    privateWork: true,
  },
  {
    id: 'accounts-portal',
    map: { x: 88, y: 36 },
    no: 'P-08',
    name: 'Accounts Portal',
    kind: 'Internal finance platform',
    context: 'Ascend Capital',
    era: 'code',
    headline: 'Login and secure backend paths the finance team depends on.',
    callouts: [
      {
        label: 'Auth flows',
        detail: 'Implemented login with both password-based and OTP-based authentication.',
      },
      {
        label: 'Secure access',
        detail: 'Backend workflows and access logic supporting internal finance and accounts operations.',
      },
    ],
    stack: ['Express', 'OTP auth', 'PostgreSQL'],
    privateWork: true,
  },
  {
    id: 'virtual-earth',
    map: { x: 96, y: 66 },
    no: 'P-09',
    name: 'Virtual Earth',
    kind: 'MERN application',
    context: 'Personal',
    era: 'code',
    headline: 'A full MERN build, deployed and live.',
    callouts: [
      { label: 'Full stack', detail: 'React client and Node/Express server, deployed to Vercel.' },
    ],
    stack: ['MongoDB', 'Express', 'React', 'Node.js'],
    href: 'https://github.com/Rajkumar-17/Virtual-Earth',
    hrefLabel: 'Source',
  },
]

/** Blender / 3D work. Links are supplied by the owner — see NEEDS_URL. */
export const threeD = {
  headline: 'Modelling in Blender, published as commercial assets.',
  body: 'Two models published on CGTrader and a Blender portfolio on Behance. The same instinct as the backend work — build the thing properly, then ship it where people can actually use it.',
  items: [
    {
      label: 'CGTrader',
      note: '2 published models',
      key: 'cgtrader' as const,
    },
    {
      label: 'Behance',
      note: 'Blender portfolio',
      key: 'behance' as const,
    },
    {
      label: 'Three.js — Basic Scene',
      note: '3D on the web',
      key: 'threejs' as const,
      href: 'https://github.com/Rajkumar-17/Basic-Scene',
    },
  ],
} as const

/**
 * The arc, as chapters rather than a scroll ride: three eras of making,
 * each holding real work. Reachable, skippable, never gating the proposition.
 */
export const eras = [
  {
    id: 'paper',
    numeral: 'I',
    title: 'Pen & paper',
    years: '2019 — 2023',
    lead: 'Before anything compiles, it gets drawn.',
    body: 'Computer Science at Jodhpur Institute of Engineering and Technology. The Unity years — Monster Chase started as sketched levels and hand-written state machines before it was ever a build. Still where every system starts: on paper, in plan view.',
    marks: ['B.Tech, Computer Science', 'Unity & C#', 'Blender modelling', 'Football'],
  },
  {
    id: 'code',
    numeral: 'II',
    title: 'Code',
    years: '2024 — 2026',
    lead: 'The drawing becomes a system that has to stay up.',
    body: 'Senior Software Developer at Ascend Capital. Six platforms in production — lending, field operations, dealers, HR, auth, accounts. Queues, schedulers, migrations, refresh tokens, deployments at 2am. The unglamorous part where the work is actually proven.',
    marks: ['Node.js & Express', 'PostgreSQL & Redis', 'Microservices', 'Production ownership'],
  },
  {
    id: 'ai',
    numeral: 'III',
    title: 'AI',
    years: 'now — next',
    lead: 'The machine takes the parts nobody should be doing by hand.',
    body: 'OCR pipelines reading loan documents. Extraction workflows that removed manual review. Résumé parsing that made hiring one flow instead of five. Not a chatbot bolted onto a product — AI pointed at the specific manual step that hurt, and removed it.',
    marks: ['OCR & document extraction', 'Prompt engineering', 'n8n workflow automation', 'AI-assisted development'],
  },
] as const

export const toolset = [
  { group: 'Languages', items: ['JavaScript', 'Python', 'C#'] },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'REST APIs', 'Microservices', 'Cron jobs', 'Schedulers'] },
  { group: 'Frontend', items: ['React.js', 'React Native', 'Redux', 'HTML', 'CSS'] },
  { group: 'Data', items: ['PostgreSQL', 'Redis', 'Sequelize', 'BullMQ'] },
  { group: 'AI / Automation', items: ['OCR', 'Document extraction', 'Prompt engineering', 'n8n', 'AI-assisted development'] },
  { group: '3D / Games', items: ['Blender', 'Unity', 'C#', 'Three.js'] },
  { group: 'Tooling', items: ['Git', 'Bitbucket', 'SmartGit', 'Docker', 'Postman', 'SSH', 'Ubuntu Linux'] },
] as const

export const about = {
  lead: 'Jaipur, India.',
  paragraphs: [
    'I work across a range that does not usually sit in one person: production backends that handle money and documents, game systems in Unity, and modelling in Blender. The overlap is the point — I can build the thing and I can make it look like something.',
    'Off the keyboard I play football, which is where I learned the only project-management lesson that ever stuck: the person who passes well is worth more than the person who dribbles well.',
  ],
  education: {
    degree: 'B.Tech, Computer Science',
    school: 'Jodhpur Institute of Engineering and Technology',
    period: '2019 — 2023',
  },
  certifications: [
    { name: 'Python for Everybody', issuer: 'Coursera' },
    { name: 'Introduction to HTML5', issuer: 'Coursera' },
    { name: 'Fundamentals of Digital Marketing', issuer: 'Google' },
  ],
} as const

