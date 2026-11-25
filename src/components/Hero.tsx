import { Suspense, lazy } from 'react'
import { ArrowDown } from './Icons'
import { PROFILE } from '../data/profile'
import { CASES, caseHref } from '../data/work'
import { useRouter } from '../router'

// Three.js is the heaviest thing on the site; it loads after first paint.
const HeroRing = lazy(() => import('./HeroRing'))

// The two titles, each split where a phone breaks it onto two lines.
const PHRASES: [string, string][] = [
  ['AI', 'ENGINEER'],
  ['FULL STACK', 'AI DEVELOPER'],
]
const CAPTIONS: [string, string] = ['BUILDS PRODUCTS END TO END', 'FROM THE MODEL TO THE APP']

export default function Hero() {
  const { navigate } = useRouter()
  // The ring's cards are in the same order as the cases.
  const openCard = (i: number) => CASES[i] && navigate(caseHref(CASES[i]))
  const jump = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('work')
    if (!target) return
    e.preventDefault()
    const top = target.getBoundingClientRect().top + window.scrollY - 52
    window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* The canvas title is decorative; this is the real one. */}
      <h1 className="sr-only" id="hero-title">
        {PROFILE.name}. {PROFILE.summary}
      </h1>

      <Suspense fallback={<div className="ring" />}>
        <HeroRing phrases={PHRASES} captions={CAPTIONS} onOpen={openCard} />
      </Suspense>

      <img
        className="hero__character"
        src="/characters/hero2.webp"
        alt=""
        width={760}
        height={1140}
        fetchPriority="high"
        decoding="async"
      />

      <a className="explore" href="#work" onClick={jump}>
        <span>Explore</span>
        <ArrowDown />
      </a>
    </section>
  )
}
