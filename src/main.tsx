import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BriefcaseBusiness, Code2, Mail, Menu, Moon, Phone, Sun, X, Send } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import './style.css';
import { profile, skills, experience, education, projects } from './data';

const contacts = [
  { label: 'E-mail', value: profile.email, href: 'mailto:' + profile.email, copy: profile.email, Icon: Mail },
  { label: 'Phone Number', value: profile.phoneDisplay, href: 'tel:' + profile.phoneIntl, copy: profile.phone, Icon: Phone },
  { label: 'LinkedIn', value: 'linkedin.com/in/walaa-salah-a4720810a', href: profile.linkedIn, external: true, Icon: BriefcaseBusiness },
  { label: 'GitHub', value: 'github.com/walaasalah', href: profile.github, external: true, Icon: Code2 },
];

function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Reveal({ className = '', delay = 0, children }: { className?: string; delay?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={(className + ' reveal' + (shown ? ' in' : '')).trim()} style={{ '--d': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

function Section({ id, title, children, reveal = true }: { id: string; title: string; children: ReactNode; reveal?: boolean }) {
  return (
    <section className="section" id={id} aria-labelledby={id + '-title'}>
      <div className="wrap section-grid">
        <h2 id={id + '-title'}>{title}</h2>
        {reveal ? <Reveal className="section-body">{children}</Reveal> : <div className="section-body">{children}</div>}
      </div>
    </section>
  );
}

const allSkills = [...new Set(skills.flatMap(group => group.items))];

function SkillTicker() {
  return (
    <div className="skill-ticker" aria-label="Skills">
      <div className="skill-track">
        {[0, 1].map(copy => (
          <ul className="skill-run" key={copy} aria-hidden={copy === 1}>
            {allSkills.map(item => <li key={item}>{item}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}

function ApiPanel() {
  const lines = [
    <><span className="k">"name"</span>: <span className="s">"Walaa Salah"</span>,</>,
    <><span className="k">"role"</span>: <span className="s">"Full Stack Developer"</span>,</>,
    <><span className="k">"backend"</span>: [<span className="s">"C#"</span>, <span className="s">"ASP.NET Core"</span>, <span className="s">"Web Forms"</span>, <span className="s">"SQL Server"</span>],</>,
    <><span className="k">"frontend"</span>: [<span className="s">"React"</span>, <span className="s">"Next.js"</span>]</>,
  ];
  return (
    <div className="api" aria-hidden="true">
      <div className="api-bar">
        <span className="api-method">GET</span>
        <span className="api-path">/developers/walaa-salah</span>
        <span className="api-status">200 OK</span>
      </div>
      <pre className="api-body">
        <span className="line" style={{ '--i': 0 } as CSSProperties}>{'{'}</span>
        {lines.map((line, index) => (
          <span className="line indent" style={{ '--i': index + 1 } as CSSProperties} key={index}>{line}</span>
        ))}
        <span className="line" style={{ '--i': lines.length + 1 } as CSSProperties}>{'}'}</span>
      </pre>
    </div>
  );
}

function Shot({ project }: { project: (typeof projects)[number] }) {
  const [failed, setFailed] = useState(false);
  const src = import.meta.env.BASE_URL + 'projects/' + project.slug + '.webp';
  return (
    <div className="shot">
      {failed ? (
        <span className="shot-fallback" aria-hidden="true">{project.category}</span>
      ) : (
        <img src={src} width="1200" height="600" loading="lazy" decoding="async" alt={'Screenshot of the ' + project.name + ' project'} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

function ProjectCard({ project, index }: { project: (typeof projects)[number]; index: number }) {
  return (
    <Reveal className="cell" delay={(index % 2) * 110}>
    <article className="feature">
      <div className="project-media">
        <Shot project={project} />
        <ProjectLink project={project} />
      </div>
      <div className="feature-body">
        <p className="stack">{project.category}</p>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <Tags items={project.tech} />
      </div>
    </article>
    </Reveal>
  );
}

function ProjectLink({ project }: { project: (typeof projects)[number] }) {
  return (
    <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={'View ' + project.name + ' project (opens in a new tab)'}>
      <ArrowUpRight size={25} aria-hidden="true" />
    </a>
  );
}

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [copied, setCopied] = useState('');
  const [showTop, setShowTop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const projectsTrack = useRef<HTMLDivElement | null>(null);
  const visible = projects;
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The selected theme still applies for this visit.
    }
  }, [theme]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const track = projectsTrack.current;
    if (!track || visible.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let paused = false;
    const card = () => track.querySelector<HTMLElement>('.cell');
    const moveNext = () => {
      if (paused) return;
      const firstCard = card();
      if (!firstCard) return;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 24;
      const step = firstCard.offsetWidth + gap;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - firstCard.offsetWidth / 2) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    };
    const pause = () => { paused = true; };
    const resume = () => { paused = false; };
    track.addEventListener('mouseenter', pause);
    track.addEventListener('mouseleave', resume);
    track.addEventListener('focusin', pause);
    track.addEventListener('focusout', resume);
    const interval = window.setInterval(moveNext, 2500);

    return () => {
      window.clearInterval(interval);
      track.removeEventListener('mouseenter', pause);
      track.removeEventListener('mouseleave', resume);
      track.removeEventListener('focusin', pause);
      track.removeEventListener('focusout', resume);
    };
  }, [visible.length]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['skills', 'experience', 'projects', 'contact'];
    const updateActiveSection = () => {
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
      const marker = Math.max(headerHeight + 24, window.innerHeight * 0.4);
      let current = '';
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (section) {
          const bounds = section.getBoundingClientRect();
          if (bounds.top <= marker && bounds.bottom > headerHeight) current = id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = 'contact';
      setActiveSection(current);
    };
    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const nextTheme: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';

  function moveProjects(direction: -1 | 1) {
    const track = projectsTrack.current;
    const card = track?.querySelector<HTMLElement>('.cell');
    if (!track || !card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 24;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'auto' });
  }

  async function copyText(text: string, label: string) {
    let message = label + ' copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message = 'Copy failed. Select the text and copy it.';
    }
    setCopied(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(''), 2600);
  }

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap nav">
          <a className="brand" href="#top" aria-label="Walaa Salah, back to top">Walaa Salah</a>
          <nav id="primary-navigation" className={menuOpen ? 'is-open' : ''} aria-label="Main">
            <a href="#skills" className={activeSection === 'skills' ? 'active' : ''} aria-current={activeSection === 'skills' ? 'location' : undefined} onClick={() => { setActiveSection('skills'); setMenuOpen(false); }}>Skills</a>
            <a href="#experience" className={activeSection === 'experience' ? 'active' : ''} aria-current={activeSection === 'experience' ? 'location' : undefined} onClick={() => { setActiveSection('experience'); setMenuOpen(false); }}>Experience</a>
            <a href="#projects" className={activeSection === 'projects' ? 'active' : ''} aria-current={activeSection === 'projects' ? 'location' : undefined} onClick={() => { setActiveSection('projects'); setMenuOpen(false); }}>Projects</a>
            <a href="#contact" className={activeSection === 'contact' ? 'active' : ''} aria-current={activeSection === 'contact' ? 'location' : undefined} onClick={() => { setActiveSection('contact'); setMenuOpen(false); }}>Contact</a>
          </nav>
          <button className="icon-button theme-toggle" type="button" onClick={() => setTheme(nextTheme)} aria-label={'Switch to ' + nextTheme + ' theme'}>
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen(open => !open)} aria-expanded={menuOpen} aria-controls="primary-navigation" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title">{profile.name}</h1>
              <p className="role">{profile.role}</p>
              <p className="lead">
                I design and build web applications end to end, from APIs and databases with ASP.NET Core and SQL Server to user interfaces with React and Next.js.
              </p>
              <div className="actions">
                <a className="button primary" href="#projects">See My Project</a>
                <a className="button" href={import.meta.env.BASE_URL + 'Walaa-Salah-Abbas-CV.pdf'} download><ArrowDownToLine size={17} aria-hidden="true" />Download CV</a>
              </div>
            </div>
            <div className="hero-visual">
              <div className="portrait">
                <img src={import.meta.env.BASE_URL + 'walaa.webp'} width="800" height="1000" alt="Portrait of Walaa Salah" fetchPriority="high" decoding="async" />
              </div>
              <ApiPanel />
            </div>
          </div>
        </section>

        <Section id="skills" title="Skills">
          <p className="section-intro centered-intro">Tools and technologies I use to build web applications.</p>
          <SkillTicker />
        </Section>

        <Section id="experience" title="Experience">
          <p className="section-intro centered-intro">A look at the roles and teams that have shaped my career.</p>
          <ol className="timeline">
            {experience.map(job => (
              <li key={job.title}>
                <p className="period">{job.period}</p>
                <h3>{job.title}</h3>
                <p className="org">{job.org}</p>
                {job.summary && <p className="summary">{job.summary}</p>}
                <Tags items={job.tags} />
              </li>
            ))}
          </ol>
          <h3 className="subhead">Education</h3>
          <p className="section-intro centered-intro">The education and training behind my software development journey.</p>
          <ul className="timeline plain">
            {education.map(item => (
              <li key={item.title}>
                <p className="period">{item.period}</p>
                <h4>{item.title}</h4>
                <p className="org">{item.org}</p>
                {item.tags && <Tags items={item.tags} />}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="projects" title="Projects" reveal={false}>
          <p className="section-intro centered-intro">A selection of web applications and interfaces I have built.</p>
          <div className="cards project-carousel" ref={projectsTrack}>
            {visible.map((project, index) => <ProjectCard project={project} index={index} key={project.slug} />)}
          </div>
          <div className="carousel-controls" aria-label="Project navigation">
            <button className="carousel-arrow" type="button" onClick={() => moveProjects(-1)} aria-label="Previous projects"><ArrowLeft size={21} aria-hidden="true" /></button>
            <button className="carousel-arrow" type="button" onClick={() => moveProjects(1)} aria-label="Next projects"><ArrowRight size={21} aria-hidden="true" /></button>
          </div>
        </Section>

        <Section id="contact" title="Contact">
          <p className="section-intro centered-intro">Have a project or question? Send me a message and I’ll get back to you.</p>
          <ContactForm />
          <ul className="contact-list">
            {contacts.map(item => (
              <li key={item.label}>
                <span className="contact-icon" aria-hidden="true"><item.Icon size={21} strokeWidth={1.6} /></span>
                <div className="contact-copy">
                  <span className="contact-label">{item.label}</span>
                  <a className="contact-value" href={item.href} {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {item.value}
                    {item.external && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                </div>
                {item.copy ? (
                  <button className="copy" type="button" onClick={() => copyText(item.copy, item.label)} aria-label={'Copy ' + item.label.toLowerCase()}>Copy</button>
                ) : <span />}
              </li>
            ))}
          </ul>
          <p className="copy-status" role="status">{copied}</p>
        </Section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} Walaa Salah Abbas</p>
        </div>
      </footer>
      <a className={'to-top' + (showTop ? ' visible' : '')} href="#top" aria-label="Back to top">
        <ArrowUp size={22} aria-hidden="true" />
      </a>
    </>
  );
}

function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isOpeningEmail, setIsOpeningEmail] = useState(false);
  const [formStatus, setFormStatus] = useState('');
  const text = `Hi Walaa,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`;
  const emailHref = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio inquiry from ' + (name || 'a visitor'))}&body=${encodeURIComponent(text)}`;

  return (
    <form className="contact-form" onSubmit={event => {
      event.preventDefault();
      setIsOpeningEmail(true);
      setFormStatus('');
      window.location.href = emailHref;
      window.setTimeout(() => {
        setName('');
        setEmail('');
        setMessage('');
        setIsOpeningEmail(false);
        setFormStatus('Email draft opened. Complete sending it in your email app.');
      }, 900);
    }}>
      <div className="form-row">
        <label>Name<input autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Your name" required /></label>
        <label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
      </div>
      <label>What can I help you with?<textarea value={message} onChange={event => setMessage(event.target.value)} placeholder="Tell me a little about what you have in mind..." rows={5} required /></label>
      <div className="form-actions">
        <button className="button primary" type="submit" disabled={isOpeningEmail}>
          {isOpeningEmail ? 'Opening email...' : 'Send message'} <Send size={16} aria-hidden="true" />
        </button>
      </div>
      <p className="form-status" role="status" aria-live="polite">{formStatus}</p>
    </form>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element was not found');
createRoot(rootElement).render(<App />);
