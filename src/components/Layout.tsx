import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { LEAVE_EVENT, Link, useIsActive, useRouter } from '../router'
import { PROFILE } from '../data/profile'
import { caseBySlug } from '../data/work'
import useSeen from '../hooks/useSeen'
import { ArrowLeft, GitHubIcon, LOGO_PATH, LinkedInIcon, Logo, PinIcon } from './Icons'
import Intro from './Intro'
import Cursor from '../motion/Cursor'
import Marquee from '../motion/Marquee'
import { initPointerEffects } from '../motion/pointer'

export const NAV = [
  { to: '/', label: 'Work' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/experience', label: 'Experience' },
  { to: '/resume', label: 'Résumé' },
  { to: '/contact', label: 'Contact' },
]

function Tab({ to, label, onClick }: { to: string; label: string; onClick?: () => void }) {
  const { path } = useRouter()
  const sub = useIsActive(to)
  // "Work" also owns the case-study pages underneath it; "About" owns skills.
  const active = to === '/' ? path === '/' || path.startsWith('/work/') : to === '/about' ? sub || path === '/skills' : sub
  return (
    <Link className="tab" to={to} aria-current={active ? 'page' : undefined} onClick={onClick}>
      {label}
    </Link>
  )
}

function Socials() {
  return (
    <>
      <a className="hdr-mail" href={`mailto:${PROFILE.email}`}>
        {PROFILE.email}
      </a>
      <a className="hdr-icon" href={PROFILE.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub">
        <GitHubIcon />
      </a>
      <a className="hdr-icon" href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
        <LinkedInIcon />
      </a>
    </>
  )
}

function Header({ dark }: { dark: boolean }) {
  const [open, setOpen] = useState(false)
  const { path } = useRouter()

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('is-locked')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('is-locked')
    }
  }, [open])

  return (
    <header className={`site-header${dark ? ' site-header--dark' : ''}${open ? ' site-header--open' : ''}`}>
      <div className="site-header__bar">
        <div className="site-header__left">
          <Link className="brand" to="/" aria-label={`${PROFILE.name}, home`}>
            <Logo />
          </Link>
          <span className="where">
            <PinIcon />
            {PROFILE.location}
          </span>
        </div>

        <nav className="tabs" aria-label="Main">
          {NAV.map((n) => (
            <Tab key={n.to} {...n} />
          ))}
        </nav>

        <div className="site-header__right">
          <Socials />
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="menu" id="menu" hidden={!open}>
        <nav className="menu__nav" aria-label="Menu">
          {NAV.map((n, i) => (
            <span className="menu__item" key={n.to} style={{ ['--k' as string]: i }}>
              <Tab {...n} onClick={() => setOpen(false)} />
            </span>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">
            LinkedIn
          </a>
        </div>
      </div>
    </header>
  )
}

const clock = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: PROFILE.timeZone }).format(new Date())

/**
 * The closing frame: the two titles running as a band of poster type that
 * follows the scroll, the address to write to, and the mark drawing itself.
 */
function Footer({ footRef }: { footRef: React.RefObject<HTMLElement | null> }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.35)
  const [time, setTime] = useState(clock)

  useEffect(() => {
    const id = window.setInterval(() => setTime(clock()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <footer className="site-footer" ref={footRef}>
      <Marquee className="site-footer__band" items={[...PROFILE.roles]} outline />

      <div ref={ref} className={`site-footer__inner${seen ? ' is-seen' : ''}`}>
        <p className="site-footer__status">
          <span className="live-dot" aria-hidden="true" />
          Open to full-time roles from mid-2027
        </p>

        <a className="site-footer__mail" href={`mailto:${PROFILE.email}`} data-cursor="Write">
          {PROFILE.email}
        </a>

        <svg className="site-footer__mark" viewBox="-1 -1 50 42" role="img" aria-label={PROFILE.name}>
          <path d={LOGO_PATH} pathLength={1} fillRule="evenodd" />
        </svg>

        <div className="site-footer__links">
          <a className="hdr-icon" href={PROFILE.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub">
            <GitHubIcon />
          </a>
          <a className="hdr-icon" href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
        </div>

        <p className="site-footer__year">
          {PROFILE.location} · {time} {PROFILE.timeZoneLabel} · {new Date().getFullYear()}
        </p>

        <nav className="site-footer__nav" aria-label="Footer">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}

/** What the shutter says while it is closed: where you are going. */
function labelFor(path: string) {
  if (path.startsWith('/work/')) return caseBySlug(path.slice('/work/'.length))?.brand ?? 'Work'
  if (path === '/services/privacy-guardian') return 'Privacy Guardian'
  if (path === '/services/privacy-guardian/live') return 'Live Desktop'
  if (path === '/services/mediator') return 'Mediator'
  if (path === '/skills') return 'Skills'
  return NAV.find((n) => n.to === path)?.label ?? ''
}

const COLUMNS = [0, 1, 2, 3, 4]

/**
 * The cut between pages. Five black columns rise over the page being left,
 * carrying the name of the page being opened; the page is swapped behind
 * them, and they carry on up and away. Back and forward skip it.
 */
function Shutter() {
  const { path } = useRouter()
  const [state, setState] = useState<{ phase: 'in' | 'out'; label: string; id: number } | null>(null)

  useEffect(() => {
    const onLeave = (e: Event) => setState({ phase: 'in', label: labelFor((e as CustomEvent<string>).detail), id: Date.now() })
    window.addEventListener(LEAVE_EVENT, onLeave)
    return () => window.removeEventListener(LEAVE_EVENT, onLeave)
  }, [])

  // The new page is in place: open, then get out of the way.
  useEffect(() => {
    setState((s) => (s?.phase === 'in' ? { ...s, phase: 'out' } : s))
    const t = window.setTimeout(() => setState((s) => (s?.phase === 'out' ? null : s)), 950)
    return () => window.clearTimeout(t)
  }, [path])

  if (!state) return null
  return (
    <div className={`shutter is-${state.phase}`} key={state.id} aria-hidden="true">
      {COLUMNS.map((i) => (
        <span className="shutter__col" key={i} style={{ ['--i' as string]: i }} />
      ))}
      <span className="shutter__label">
        <span>{state.label}</span>
      </span>
    </div>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter()
  const main = useRef<HTMLElement>(null)
  const foot = useRef<HTMLElement>(null)
  const first = useRef(true)
  const [dark, setDark] = useState(false)
  const onCase = path.startsWith('/work/')

  // Magnetic buttons and the tilting products: one set of listeners for the site.
  useEffect(() => initPointerEffects(), [])

  // Keyboard and screen-reader users land on the new page, not the header.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    main.current?.focus({ preventScroll: true })
  }, [path])

  // The header turns white-on-black once the black footer reaches it.
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const f = foot.current
      setDark(!!f && f.getBoundingClientRect().top < 40)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [path])

  return (
    <>
      <Intro />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {onCase ? (
        <Link className="back-pill" to="/">
          <ArrowLeft /> Gallery
        </Link>
      ) : (
        <Header dark={dark} />
      )}

      <main id="main" ref={main} tabIndex={-1} className={onCase ? 'main main--case' : 'main'} key={path}>
        {children}
      </main>

      <Footer footRef={foot} />

      {/* How far down the page you are, as a hairline under the header. */}
      <div className={`scroll-progress${onCase ? ' scroll-progress--top' : ''}`} aria-hidden="true" />

      <Shutter />
      <Cursor />
    </>
  )
}
