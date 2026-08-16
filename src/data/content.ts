/**
 * Single source of truth for every word in the grimoire.
 *
 * Pages read from here — no hardcoded copy in JSX. Route metadata, SEO strings
 * and System toast lines live alongside the résumé content so a page can never
 * drift from its own title.
 */

/* ------------------------------------------------------------------ *
 *  Types
 * ------------------------------------------------------------------ */

export type Rank = 'S' | 'A' | 'B' | 'C'

export type PageId =
  | 'cover'
  | 'status'
  | 'skills-core'
  | 'skills-arcane'
  | 'raids'
  | 'raid-lms'
  | 'raid-ascend-staff'
  | 'raid-partners'
  | 'raid-hr-portal'
  | 'raid-security'
  | 'origin'
  | 'contact'

export interface PageMeta {
  readonly id: PageId
  /** 1-based folio number shown in the page indicator. */
  readonly folio: number
  readonly path: string
  /** Short label for Quick Travel and aria-labels. */
  readonly label: string
  readonly kicker: string
  readonly seoTitle: string
  readonly seoDescription: string
  /** Fired once per session the first time the page is reached. */
  readonly toast?: string
  readonly rank?: Rank
}

export interface StatLine {
  readonly label: string
  readonly value: number
}

export interface SkillNode {
  readonly id: string
  readonly label: string
  /** Branch this node hangs from; `null` marks the branch root itself. */
  readonly branch: string | null
  readonly detail: string
}

export interface SkillBranch {
  readonly id: string
  readonly label: string
  readonly accent: 'mana' | 'arcane' | 'gold' | 'ember'
  readonly nodes: readonly SkillNode[]
}

export interface Raid {
  readonly id: PageId
  readonly path: string
  readonly name: string
  readonly subtitle: string
  readonly rank: Rank
  readonly objectives: readonly string[]
  readonly tech: readonly string[]
  /** Optional second panel on the same page (used by the security raid). */
  readonly secondary?: {
    readonly name: string
    readonly subtitle: string
    readonly objectives: readonly string[]
  }
}

export interface Certification {
  readonly name: string
  readonly issuer: string
}

export interface ContactLink {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly href: string
  readonly external: boolean
  readonly icon: 'mail' | 'phone' | 'github' | 'file'
}

/* ------------------------------------------------------------------ *
 *  Hunter
 * ------------------------------------------------------------------ */

export const hunter = {
  name: 'Rajkumar Gehlot',
  role: 'AI-Enabled Full-Stack Developer',
  location: 'Jaipur, Rajasthan',
  className: 'Full-Stack Developer',
  rank: 'S' as Rank,
  title: 'AI-Enabled Builder',
  coverHint: 'Turn the page to begin the raid →',
} as const

export const stats: readonly StatLine[] = [
  { label: 'Frontend', value: 88 },
  { label: 'Backend', value: 92 },
  { label: 'Databases', value: 90 },
  { label: 'AI / Automation', value: 85 },
  { label: 'DevOps', value: 78 },
]

export const about: readonly string[] = [
  'Full-stack developer at Ascend Capital, building the lending platforms that internal teams, field staff and dealer partners run on every day.',
  'Focus sits on backend performance — query optimisation, reliable APIs, scheduled jobs — alongside OCR and AI-assisted document workflows that cut manual review effort.',
  'Comfortable across the whole line: React and React Native on the surface, Node.js, PostgreSQL and Redis underneath, automation wired through the middle.',
]

/* ------------------------------------------------------------------ *
 *  Skill trees
 * ------------------------------------------------------------------ */

export const coreBranches: readonly SkillBranch[] = [
  {
    id: 'languages',
    label: 'Languages',
    accent: 'gold',
    nodes: [
      { id: 'javascript', label: 'JavaScript', branch: 'languages', detail: 'Primary language across services and interfaces.' },
      { id: 'python', label: 'Python', branch: 'languages', detail: 'Scripting, data extraction and automation tasks.' },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    accent: 'arcane',
    nodes: [
      { id: 'react', label: 'React.js', branch: 'frontend', detail: 'Component architecture for internal and partner platforms.' },
      { id: 'react-native', label: 'React Native', branch: 'frontend', detail: 'Field-staff mobile app with tracking and notifications.' },
      { id: 'redux', label: 'Redux', branch: 'frontend', detail: 'Predictable state across long operational workflows.' },
      { id: 'html', label: 'HTML', branch: 'frontend', detail: 'Semantic, accessible markup.' },
      { id: 'css', label: 'CSS', branch: 'frontend', detail: 'Responsive layout and design systems.' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    accent: 'mana',
    nodes: [
      { id: 'node', label: 'Node.js', branch: 'backend', detail: 'Core runtime for every service shipped.' },
      { id: 'express', label: 'Express.js', branch: 'backend', detail: 'HTTP layer for platform and microservices.' },
      { id: 'rest', label: 'REST APIs', branch: 'backend', detail: 'Consistent contracts consumed by web and mobile.' },
      { id: 'microservices', label: 'Microservices', branch: 'backend', detail: 'Separated auth and domain services.' },
      { id: 'cron', label: 'Cron Jobs', branch: 'backend', detail: 'Recurring operational processes and alerts.' },
      { id: 'schedulers', label: 'Schedulers', branch: 'backend', detail: 'Backend job orchestration and retries.' },
    ],
  },
]

export const arcaneBranches: readonly SkillBranch[] = [
  {
    id: 'databases',
    label: 'Databases',
    accent: 'mana',
    nodes: [
      { id: 'postgres', label: 'PostgreSQL', branch: 'databases', detail: 'Schema design, indexing and query optimisation.' },
      { id: 'redis', label: 'Redis', branch: 'databases', detail: 'Caching, sessions and token storage.' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    accent: 'arcane',
    nodes: [
      { id: 'git', label: 'Git', branch: 'tools', detail: 'Branching, reviews and release hygiene.' },
      { id: 'bitbucket', label: 'Bitbucket', branch: 'tools', detail: 'Repository hosting and pull-request flow.' },
      { id: 'smartgit', label: 'SmartGit', branch: 'tools', detail: 'Visual history and conflict resolution.' },
      { id: 'postman', label: 'Postman', branch: 'tools', detail: 'API contract testing and collections.' },
      { id: 'ssh', label: 'SSH', branch: 'tools', detail: 'Server access for releases and hotfixes.' },
      { id: 'vscode', label: 'VS Code', branch: 'tools', detail: 'Daily editor.' },
      { id: 'cursor', label: 'Cursor', branch: 'tools', detail: 'AI-assisted editing and refactors.' },
      { id: 'ubuntu', label: 'Ubuntu Linux', branch: 'tools', detail: 'Deployment and operations environment.' },
    ],
  },
  {
    id: 'ai-automation',
    label: 'AI / Automation',
    accent: 'ember',
    nodes: [
      { id: 'ocr', label: 'OCR', branch: 'ai-automation', detail: 'Document parsing inside loan workflows.' },
      { id: 'prompting', label: 'Prompt Engineering', branch: 'ai-automation', detail: 'Reliable extraction and verification prompts.' },
      { id: 'extraction', label: 'Document Extraction', branch: 'ai-automation', detail: 'Structured fields out of unstructured files.' },
      { id: 'ai-dev', label: 'AI-Assisted Development', branch: 'ai-automation', detail: 'Faster delivery without losing review rigour.' },
      { id: 'n8n', label: 'n8n Workflow Automation', branch: 'ai-automation', detail: 'Glue between systems and operational alerts.' },
    ],
  },
  {
    id: 'ai-tools',
    label: 'AI Tools',
    accent: 'gold',
    nodes: [
      { id: 'chatgpt', label: 'ChatGPT', branch: 'ai-tools', detail: 'Exploration and drafting.' },
      { id: 'claude', label: 'Claude', branch: 'ai-tools', detail: 'Long-context reasoning and code review.' },
      { id: 'copilot', label: 'GitHub Copilot', branch: 'ai-tools', detail: 'Inline completion in the editor.' },
      { id: 'gemini', label: 'Gemini', branch: 'ai-tools', detail: 'Comparative prompting and multimodal checks.' },
    ],
  },
]

/* ------------------------------------------------------------------ *
 *  Experience
 * ------------------------------------------------------------------ */

export const experience = {
  role: 'Senior Software Developer',
  company: 'Ascend Capital',
  location: 'Jaipur',
  period: 'Mar 2024 → Present',
  collaboration:
    'Collaborated with product, QA and engineering teams on sprint planning, debugging, end-to-end testing, deployments and code reviews.',
} as const

export const raids: readonly Raid[] = [
  {
    id: 'raid-lms',
    path: '/raid/lms',
    name: 'Loan Management System',
    subtitle: 'LMS — core lending platform',
    rank: 'S',
    objectives: [
      'Integrated third-party KYC, payments and vehicle-tracking APIs powering business-critical loan workflows.',
      'Optimized SQL queries, reporting endpoints and data-access logic for backend performance, reliability and consistent API responses.',
      'Built OCR-based document parsing and AI-assisted verification workflows, cutting manual review effort.',
      'Improved document-handling accuracy via prompting and extraction-based workflows.',
      'Automated recurring processes, scheduled jobs and operational alerts with cron jobs and backend schedulers.',
      'Resolved production issues, shipped hotfixes and ran releases via Git, Bitbucket, SmartGit and SSH.',
    ],
    tech: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'OCR', 'Cron'],
  },
  {
    id: 'raid-ascend-staff',
    path: '/raid/ascend-staff',
    name: 'Ascend Staff',
    subtitle: 'Internal staff operations',
    rank: 'A',
    objectives: [
      'Built features for attendance, staff tracking, loan creation, collections, dealer onboarding and issue management used by field and internal teams.',
      'Delivered geofencing, foreground staff location tracking and app notifications for operational visibility.',
    ],
    tech: ['React Native', 'Redux', 'Node.js', 'PostgreSQL', 'Geofencing'],
  },
  {
    id: 'raid-partners',
    path: '/raid/partners',
    name: 'Partners Web / EV-Cred',
    subtitle: 'Dealer platform',
    rank: 'A',
    objectives: [
      'Dealer-facing platform for tracking loan progress and uploading documents (RC files, PDD clearance).',
      'Improved partner workflows for document submission, loan visibility and dealer-side process handling.',
    ],
    tech: ['React.js', 'REST APIs', 'Node.js', 'File Uploads'],
  },
  {
    id: 'raid-hr-portal',
    path: '/raid/hr-portal',
    name: 'HR Portal',
    subtitle: 'Internal recruitment',
    rank: 'A',
    objectives: [
      'Built the HR Portal for job creation, resume parsing and candidate creation mapped to open roles.',
      'Designed centralized recruitment workflows to improve candidate handling and internal hiring operations.',
      'Shipped resume-parsing and candidate-processing features that cut manual effort.',
    ],
    tech: ['React.js', 'Node.js', 'PostgreSQL', 'Document Extraction', 'Prompt Engineering'],
  },
  {
    id: 'raid-security',
    path: '/raid/security',
    name: 'Authenticator Server',
    subtitle: 'Authentication microservice',
    rank: 'S',
    objectives: [
      'Backend auth logic and service integrations securing internal systems using IP-based controls and token-based authentication.',
      'Resolved security and compliance concerns supporting certificate readiness for internal and production environments.',
    ],
    tech: ['Node.js', 'Microservices', 'JWT', 'OTP', 'Redis'],
    secondary: {
      name: 'Accounts Portal',
      subtitle: 'Internal accounts platform',
      objectives: [
        'Implemented login workflows with password-based and OTP-based authentication.',
        'Built secure access logic and backend workflows for finance and account operations.',
      ],
    },
  },
]

/* ------------------------------------------------------------------ *
 *  Origin
 * ------------------------------------------------------------------ */

export const education = {
  degree: 'Bachelor of Technology in Computer Science',
  period: '2019 – 2023',
  institution: 'Jodhpur Institute of Engineering and Technology',
} as const

export const certifications: readonly Certification[] = [
  { name: 'Python for Everybody', issuer: 'Coursera' },
  { name: 'Introduction to HTML5', issuer: 'Coursera' },
  { name: 'Fundamentals of Digital Marketing', issuer: 'Google' },
]

/* ------------------------------------------------------------------ *
 *  Contact
 * ------------------------------------------------------------------ */

export const contactLinks: readonly ContactLink[] = [
  {
    id: 'email',
    label: 'Send a message',
    value: 'rajkumargehlot1212000@gmail.com',
    href: 'mailto:rajkumargehlot1212000@gmail.com',
    external: false,
    icon: 'mail',
  },
  {
    id: 'phone',
    label: 'Open a channel',
    value: '+91-8769608413',
    href: 'tel:+918769608413',
    external: false,
    icon: 'phone',
  },
  {
    id: 'github',
    label: 'Shadow archive',
    value: 'github.com/Rajkumar-17',
    href: 'https://github.com/Rajkumar-17',
    external: true,
    icon: 'github',
  },
  {
    id: 'resume',
    label: 'Hunter record',
    value: 'Download Résumé',
    href: '/resume.pdf',
    external: true,
    icon: 'file',
  },
]

export const contactClosing = 'The gate closes. Until the next raid.'

/* ------------------------------------------------------------------ *
 *  Page registry — order here is the order of the book
 * ------------------------------------------------------------------ */

export const pages: readonly PageMeta[] = [
  {
    id: 'cover',
    folio: 1,
    path: '/',
    label: 'Cover',
    kicker: 'The Hunter’s Grimoire',
    seoTitle: "Rajkumar Gehlot — AI-Enabled Full-Stack Developer",
    seoDescription:
      'Portfolio of Rajkumar Gehlot, AI-Enabled Full-Stack Developer based in Jaipur, Rajasthan — presented as an interactive grimoire.',
  },
  {
    id: 'status',
    folio: 2,
    path: '/status',
    label: 'Status Window',
    kicker: 'Status',
    seoTitle: 'Status Window — Rajkumar Gehlot',
    seoDescription:
      'Hunter status: full-stack developer at Ascend Capital with strengths in backend performance, databases and AI-assisted document workflows.',
    toast: 'Status window opened.',
  },
  {
    id: 'skills-core',
    folio: 3,
    path: '/skills/core',
    label: 'Skill Tree I — Core',
    kicker: 'Skill Tree I',
    seoTitle: 'Core Skill Tree — Rajkumar Gehlot',
    seoDescription:
      'Core skills: JavaScript, Python, React.js, React Native, Redux, Node.js, Express.js, REST APIs, microservices and schedulers.',
    toast: 'Skill tree unlocked.',
  },
  {
    id: 'skills-arcane',
    folio: 4,
    path: '/skills/arcane',
    label: 'Skill Tree II — Arcane',
    kicker: 'Skill Tree II',
    seoTitle: 'Arcane Skill Tree — Rajkumar Gehlot',
    seoDescription:
      'Databases, tooling and AI: PostgreSQL, Redis, Git, Postman, Ubuntu, OCR, prompt engineering, document extraction and n8n automation.',
  },
  {
    id: 'raids',
    folio: 5,
    path: '/raids',
    label: 'Raid Log',
    kicker: 'Raid Log',
    seoTitle: 'Raid Log — Rajkumar Gehlot',
    seoDescription:
      'Senior Software Developer at Ascend Capital, Jaipur since March 2024 — six platforms across lending, field operations, recruitment and auth.',
  },
  {
    id: 'raid-lms',
    folio: 6,
    path: '/raid/lms',
    label: 'Raid — Loan Management System',
    kicker: 'Raid 01',
    rank: 'S',
    seoTitle: 'Raid: Loan Management System — Rajkumar Gehlot',
    seoDescription:
      'KYC, payments and vehicle-tracking integrations, SQL and reporting optimisation, OCR document parsing and scheduled automation.',
    toast: 'S-Rank gate entered.',
  },
  {
    id: 'raid-ascend-staff',
    folio: 7,
    path: '/raid/ascend-staff',
    label: 'Raid — Ascend Staff',
    kicker: 'Raid 02',
    rank: 'A',
    seoTitle: 'Raid: Ascend Staff — Rajkumar Gehlot',
    seoDescription:
      'Attendance, staff tracking, collections and dealer onboarding with geofencing and foreground location tracking in React Native.',
  },
  {
    id: 'raid-partners',
    folio: 8,
    path: '/raid/partners',
    label: 'Raid — Partners Web / EV-Cred',
    kicker: 'Raid 03',
    rank: 'A',
    seoTitle: 'Raid: Partners Web / EV-Cred — Rajkumar Gehlot',
    seoDescription:
      'Dealer-facing platform for loan progress tracking and document uploads including RC files and PDD clearance.',
  },
  {
    id: 'raid-hr-portal',
    folio: 9,
    path: '/raid/hr-portal',
    label: 'Raid — HR Portal',
    kicker: 'Raid 04',
    rank: 'A',
    seoTitle: 'Raid: HR Portal — Rajkumar Gehlot',
    seoDescription:
      'Internal recruitment platform with job creation, resume parsing and candidate mapping built on React and Node.js.',
  },
  {
    id: 'raid-security',
    folio: 10,
    path: '/raid/security',
    label: 'Raid — Authenticator & Accounts',
    kicker: 'Raid 05',
    rank: 'S',
    seoTitle: 'Raid: Authenticator Server & Accounts Portal — Rajkumar Gehlot',
    seoDescription:
      'Authentication microservice with IP-based controls and token auth, plus an accounts portal with password and OTP login workflows.',
  },
  {
    id: 'origin',
    folio: 11,
    path: '/origin',
    label: 'Origin & Achievements',
    kicker: 'Origin',
    seoTitle: 'Origin & Achievements — Rajkumar Gehlot',
    seoDescription:
      'B.Tech in Computer Science from Jodhpur Institute of Engineering and Technology, 2019–2023, with Coursera and Google certifications.',
  },
  {
    id: 'contact',
    folio: 12,
    path: '/contact',
    label: 'Summon',
    kicker: 'Summon',
    seoTitle: 'Summon — Contact Rajkumar Gehlot',
    seoDescription:
      'Contact Rajkumar Gehlot by email, phone or GitHub, or download the résumé.',
    toast: 'Quest complete. Contact unlocked.',
  },
]

export const TOTAL_PAGES = pages.length
