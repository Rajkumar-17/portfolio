import { lazy, Suspense, useEffect, useState } from 'react'
import './city.css'
const City = lazy(() => import('./City'))
const Runner = lazy(() => import('./Runner'))
import {
  ArrowDown, ArrowDownToLine, ArrowRight, ArrowUpRight, Boxes, BrainCircuit,
  Braces, Check, CircleDot, Code2, Database, Github, GitBranch, Globe2,
  LockKeyhole, Mail, Menu, Moon, Server, Smartphone, Sun, X,
} from 'lucide-react'
import { about, profile, projects, toolset, type Project } from './data/content'

type Theme = 'dark' | 'light'
type Filter = 'All work' | 'Production' | 'Open source' | 'Personal'

const nav = [
  { href: '#work', text: 'Work' },
  { href: '#experience', text: 'Experience' },
  { href: '#skills', text: 'Stack' },
  { href: '#contact', text: 'Contact' },
]
const filters: Filter[] = ['All work', 'Production', 'Open source', 'Personal']
const ordering = ['lms', 'authenticator', 'hr-portal', 'task-management', 'ascend-staff', 'partners-web', 'accounts-portal', 'virtual-earth', 'monster-chase']
const ordered = ordering.map(id => projects.find(p => p.id === id)!).filter(Boolean)

const systems = [
  { key: 'client', label: 'Clients', detail: 'React web apps and React Native mobile workflows', icon: Smartphone, color: 'teal' },
  { key: 'api', label: 'API layer', detail: 'Node.js and Express services, authentication and REST integrations', icon: Braces, color: 'lime' },
  { key: 'data', label: 'Data stores', detail: 'PostgreSQL queries, Redis caching and session management', icon: Database, color: 'violet' },
  { key: 'ai', label: 'AI pipelines', detail: 'OpenAI and Gemini document extraction, validation and fallback', icon: BrainCircuit, color: 'orange' },
] as const

function initialTheme(): Theme {
  try { return localStorage.getItem('rg-studio-theme') === 'light' ? 'light' : 'dark' }
  catch { return 'dark' }
}

function IconLink({ href, label, children, className = '' }: { href: string; label: string; children: React.ReactNode; className?: string }) {
  return <a className={className} href={href} aria-label={label} {...(href.startsWith('http') ? {target: '_blank', rel: 'noreferrer'} : {})}>{children}</a>
}

function StudioDiagram() {
  const [active, setActive] = useState<(typeof systems)[number]['key']>('api')
  const selected = systems.find(s => s.key === active)!
  return (
    <div className="blueprint" aria-label="Original generative artwork and engineering interests">
      <div className="blueprint-header">
        <span className="mono"><span className="mini-square"/> STUDIO / 01</span>
        <span className="mono blueprint-label">CODE AS A MEDIUM</span>
      </div>
      <div className="artwork-stage">
        <img src="/studio-art.svg" alt="Original generative wireframe sculpture composed from a projected torus knot" className="studio-art"/>
        <span className="artwork-caption mono">FORM / FUNCTION — 001</span>
      </div>
      <div className="system-picker" aria-label="Explore engineering interests">
        {systems.map(({key, label, icon: Icon, color}) => (
          <button className={`system-choice ${color}${active === key ? ' active' : ''}`} type="button" key={key} aria-pressed={active === key} onClick={() => setActive(key)}>
            <Icon size={17} strokeWidth={1.6}/><span>{label}</span>
          </button>
        ))}
      </div>
      <div className="blueprint-footer" aria-live="polite">
        <span className={`signal ${selected.color}`}><CircleDot size={15}/></span>
        <div><span className="mono">{selected.label}</span><p>{selected.detail}</p></div>
      </div>
    </div>
  )
}

function ProjectArt({ project }: { project: Project }) {
  const icon = project.id === 'lms' ? Database : project.id === 'authenticator' ? LockKeyhole : project.era === 'ai' ? BrainCircuit : project.id === 'ascend-staff' ? Smartphone : project.id === 'virtual-earth' ? Globe2 : project.id === 'monster-chase' ? Boxes : project.id === 'task-management' ? GitBranch : Code2
  const Icon = icon
  const tint = project.era === 'ai' ? 'ai' : project.era === 'paper' ? 'creative' : project.context === 'Open source' ? 'opensource' : 'code'
  return (
    <div className={`project-art ${tint}`} aria-hidden="true">
      <svg viewBox="0 0 480 126" preserveAspectRatio="xMidYMid slice" className="card-lines" fill="none">
        <path d="M-10 96H87L112 71H180M-5 112H111L136 87H183M295 54H359L385 28H490M294 70H384L410 44H480M240 -10V136" stroke="currentColor" strokeWidth=".85" opacity=".32"/>
        <circle cx="240" cy="63" r="49" stroke="currentColor" strokeDasharray="4 6" opacity=".42"/>
        <circle cx="240" cy="63" r="59" stroke="currentColor" opacity=".16"/>
        <path d="M100 0V126M380 0V126" stroke="currentColor" opacity=".12"/>
        <circle cx="112" cy="71" r="3" fill="currentColor"/><circle cx="385" cy="28" r="3" fill="currentColor"/>
      </svg>
      <div className="art-symbol"><Icon size={33} strokeWidth={1.35}/></div>
      <span className="mono art-index">{project.no}</span>
      <span className="mono art-type">{project.era === 'ai' ? 'AI / DATA' : project.era === 'paper' ? 'CREATIVE' : project.context === 'Open source' ? 'OPEN SOURCE' : 'SYSTEMS'}</span>
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card" id={project.id}>
      <ProjectArt project={project}/>
      <div className="project-body">
        <div className="project-meta mono"><span>{project.context}</span>{project.privateWork ? <span className="project-visibility"><LockKeyhole size={12}/> Private</span> : <span className="project-visibility"><Github size={12}/> Source</span>}</div>
        <h3>{project.name}</h3>
        <div className="project-kind">{project.kind}</div>
        <p className="project-description">{project.headline}</p>
        <ul className="tag-list" aria-label="Technologies">{project.stack.slice(0, 5).map(tech => <li key={tech}>{tech}</li>)}{project.stack.length > 5 && <li>+{project.stack.length - 5}</li>}</ul>
        <details className="project-details">
          <summary>What I built <span className="detail-toggle" aria-hidden="true">+</span></summary>
          <dl>{project.callouts.map(c => <div key={c.label}><dt>{c.label}</dt><dd>{c.detail}</dd></div>)}</dl>
          {project.stack.length > 5 && <ul className="tag-list" aria-label="Additional technologies">{project.stack.slice(5).map(tech => <li key={tech}>{tech}</li>)}</ul>}
        </details>
        {project.href && <a className="project-link" href={project.href} target="_blank" rel="noreferrer">{project.hrefLabel ?? 'View source'}<ArrowUpRight size={15}/></a>}
      </div>
    </article>
  )
}

function WorkSection() {
  const [filter, setFilter] = useState<Filter>('All work')
  const visible = ordered.filter(p => filter === 'All work' || (filter === 'Production' ? p.context === 'Ascend Capital' : p.context === filter))
  return (
    <section id="work" className="section section-work">
      <div className="section-kicker mono"><span>01</span> SELECTED WORK <span className="kicker-line"/></div>
      <div className="section-head"><div><h2>Built to be <em>used.</em></h2><p>Production systems, public projects and experiments. Each card explains what I actually contributed.</p></div><a href={profile.github} target="_blank" rel="noreferrer" className="text-link">View GitHub <ArrowUpRight size={17}/></a></div>
      <div className="filter-bar" aria-label="Filter projects">
        <div className="filters">{filters.map(value => <button type="button" aria-pressed={filter === value} key={value} onClick={() => setFilter(value)}>{value}</button>)}</div>
        <span className="mono project-count" aria-live="polite">{visible.length} / {projects.length} PROJECTS</span>
      </div>
      <div className="project-grid">{visible.map(p => <ProjectCard key={p.id} project={p}/>)}</div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="section experience">
      <div className="section-kicker mono"><span>02</span> EXPERIENCE <span className="kicker-line"/></div>
      <div className="section-head"><div><h2>Real systems.<br/><em>Real ownership.</em></h2><p>From development through deployment, I have worked on tools that teams depend on every day.</p></div></div>
      <div className="experience-panel">
        <div className="experience-identity">
          <span className="mono company-marker"><span className="mini-square"/> FINTECH / JAIPUR</span>
          <h3>Ascend<br/>Capital</h3>
          <span className="mono">MAR 2024 — AUG 2026</span>
          <p>Software Developer → Senior Software Developer</p>
        </div>
        <ul className="experience-achievements">
          <li><span className="experience-icon"><Server size={20}/></span><div><h4>Backend and integrations</h4><p>Loan origination, KYC and payment integrations; built and maintained REST services.</p></div></li>
          <li><span className="experience-icon"><BrainCircuit size={20}/></span><div><h4>Applied AI</h4><p>Document extraction and résumé parsing with OpenAI and Gemini, validation and provider fallback.</p></div></li>
          <li><span className="experience-icon"><Database size={20}/></span><div><h4>Data and reliability</h4><p>PostgreSQL query optimization, Redis-based authentication, scheduled jobs and production issue resolution.</p></div></li>
          <li><span className="experience-icon"><Smartphone size={20}/></span><div><h4>Full-stack delivery</h4><p>React and React Native workflows for field staff, dealers, HR and finance.</p></div></li>
        </ul>
      </div>
      <div className="education-row"><span className="mono">EDUCATION / 2019–2023</span><div><strong>{about.education.degree}</strong><p>{about.education.school}</p></div><span className="mono">JODHPUR, INDIA</span></div>
    </section>
  )
}

function Creative() {
  return <section id="creative" className="section creative-section"><div className="section-kicker mono"><span>04</span> OTHER MEDIUMS <span className="kicker-line"/></div><div className="creative-panel"><div className="creative-copy"><span className="mono">CODE / PLAY / FORM</span><h2>Making is not<br/><em>one medium.</em></h2><p>Beyond production engineering, I explore interactive experiences, Unity games and Blender modelling. The same curiosity shows up whether I am building APIs or building a world.</p><a href="https://github.com/Rajkumar-17/UNITY" target="_blank" rel="noreferrer" className="text-link">Explore Unity work <ArrowUpRight size={17}/></a></div><div aria-hidden="true" className="creative-art"><div className="creative-orbit orbit-a"/><div className="creative-orbit orbit-b"/><div className="creative-orbit orbit-c"/><div className="creative-center"><Boxes size={58} strokeWidth={.8}/></div><span className="mono">STUDY / 02</span></div></div></section>
}

function Skills() {
  const skillIcons = [Braces, Server, Code2, Database, BrainCircuit, Boxes, GitBranch]
  return (
    <section id="skills" className="section">
      <div className="section-kicker mono"><span>03</span> TECHNICAL STACK <span className="kicker-line"/></div>
      <div className="section-head"><div><h2>My <em>toolkit.</em></h2><p>Production engineering first. Creative tools and personal projects are room to experiment.</p></div></div>
      <div className="skills-grid">
        {toolset.map(({group,items},index) => { const Icon = skillIcons[index]; return <article className="skill-card" key={group}><Icon size={23} strokeWidth={1.6}/><h3>{group}</h3><ul className="tag-list">{items.map(item => <li key={item}>{item}</li>)}</ul></article> })}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="contact-panel">
        <div className="section-kicker mono"><span>05</span> LET’S CONNECT <span className="kicker-line"/></div>
        <div className="contact-grid">
          <div><span className="availability"><span/> Open to opportunities</span><h2>Let’s build<br/><em>something useful.</em></h2><p>Backend, full-stack and applied AI engineering. Based in Jaipur, India; open to remote work and relocation.</p></div>
          <div className="contact-actions">
            <a className="button primary" href={`mailto:${profile.email}`}><Mail size={18}/> Email me <ArrowUpRight size={18}/></a>
            <IconLink href={profile.github} label="Visit GitHub profile" className="button outline"><Github size={18}/> GitHub <ArrowUpRight size={18}/></IconLink>
            <a className="button outline" href={profile.resume}><ArrowDownToLine size={18}/> Download résumé <ArrowDown size={18}/></a>
            <a className="contact-phone" href={profile.phoneHref}>{profile.phone}</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function ClassicPortfolio({ onCity }: { onCity: () => void }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('rg-studio-theme', theme) } catch { /* storage may be disabled */ }
  }, [theme])
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container nav-inner">
          <a className="wordmark" href="#top" aria-label="Rajkumar Gehlot home"><span className="monogram">RG<span>.</span></span><span className="wordmark-text">RAJKUMAR<br/>GEHLOT</span></a>
          <nav className={`navigation${menu ? ' is-open' : ''}`} id="primary-navigation" aria-label="Primary navigation">{nav.map(item => <a key={item.href} href={item.href} onClick={() => setMenu(false)}>{item.text}</a>)}</nav>
          <div className="nav-actions">
            <button type="button" className="classic-city-link" onClick={onCity}>Play 3D runner</button>
            <a className="nav-resume" href={profile.resume}>Résumé <ArrowUpRight size={15}/></a>
            <button className="icon-button" type="button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(v => v === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
            <button type="button" className="icon-button mobile-menu" aria-controls="primary-navigation" aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(v => !v)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
          </div>
        </div>
      </header>
      <main id="main" className="container">
        <section id="top" className="hero">
          <div className="hero-copy">
            <div className="hero-bar"><span className="availability"><span/> OPEN TO WORK</span><span className="mono hero-location">JAIPUR, IN</span></div>
            <p className="hero-name">RAJKUMAR GEHLOT <span>·</span> SOFTWARE ENGINEER</p>
            <h1>Code that<br/>makes things <em>work.</em></h1>
            <p className="hero-description">Backend & full-stack engineer with <strong>2.5+ years</strong> in production fintech. I build reliable APIs, data workflows and applied AI that solve real operational problems.</p>
            <div className="hero-actions">
              <a className="button primary" href="#work">Explore my work <ArrowRight size={18}/></a>
              <a className="button outline" href={profile.resume}><ArrowDownToLine size={18}/> Résumé</a>
              <IconLink href={profile.github} label="GitHub profile" className="button icon-only"><Github size={21}/></IconLink>
            </div>
            <div className="hero-foot mono"><Check size={14}/> NODE.JS / POSTGRESQL / AI INTEGRATION</div>
          </div>
          <StudioDiagram/>
        </section>
        <div className="metric-strip" aria-label="Experience highlights">
          <div><strong>2.5<span>+</span></strong><span className="metric-caption">Years of engineering</span></div>
          <div><strong>06</strong><span className="metric-caption">Production systems</span></div>
          <div><strong>09</strong><span className="metric-caption">Selected projects</span></div>
          <div className="metric-next"><span className="mono"><span className="mini-square"/> FOCUS / NEXT</span><strong>Backend <span>×</span> AI</strong><span className="metric-caption">Building what matters</span></div>
        </div>
        <WorkSection/>
        <Experience/>
        <Skills/>
        <Creative/>
        <Contact/>
      </main>
      <footer className="container footer"><span>© {new Date().getFullYear()} {profile.name}</span><span className="mono">MADE WITH REACT + VITE</span><a href="#top">Back to top <ArrowUpRight size={14}/></a></footer>
    </>
  )
}

export default function App() {
  const initialClassic = () => Boolean(location.hash && location.hash !== '#city') || new URLSearchParams(location.search).get('view') === 'classic'
  const [classic, setClassic] = useState(initialClassic)
  const [city, setCity] = useState(()=>new URLSearchParams(location.search).get('view')==='city')
  function showClassic(section?:string) {
    history.replaceState(null,'', location.pathname + '?view=classic' + (section ? '#' + section : ''))
    setClassic(true)
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(section) document.getElementById(section)?.scrollIntoView({behavior:'instant'})
      else window.scrollTo(0,0)
    }))
  }
  function showCity() {
    history.replaceState(null,'',location.pathname)
    window.scrollTo(0,0)
    setClassic(false)
    setCity(false)
  }
  function exploreCity(){history.replaceState(null,'',location.pathname+'?view=city');setCity(true)}
  return classic ? <ClassicPortfolio onCity={showCity}/> : <Suspense fallback={<div style={{minHeight:'100svh',background:'#e6cda9',color:'#253c3b',display:'grid',placeContent:'center',textAlign:'center',gap:12}}><h1>Loading the 3D runner…</h1><button onClick={()=>showClassic()}>Open classic portfolio</button></div>}>{city?<City onClassic={showClassic}/>:<Runner onClassic={()=>showClassic()} onCity={exploreCity}/>}</Suspense>
}
