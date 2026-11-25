import { createPortal } from 'react-dom'
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Link, useRouter } from '../router'
import useSeen from '../hooks/useSeen'
import Showcase from './show/Showcase'
import { ArrowRight } from './Icons'
import SplitText from './SplitText'
import { CASES, caseHref, type CaseStudy } from '../data/work'

/** The double frame, the CASE label and the centre ticks, shared by every panel. */
export function Frame({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`case-frame ${className}`.trim()}>
      <span className="case-label" aria-hidden="true">
        {label}
      </span>
      <span className="tick tick--top" aria-hidden="true" />
      <span className="tick tick--left" aria-hidden="true" />
      <span className="tick tick--right" aria-hidden="true" />
      <div className="case-inner">{children}</div>
    </div>
  )
}

/** Title as the reference sets it: editorial serif with an italic second line, or poster type. */
export function CaseTitle({ c, as: Tag = 'h2', id }: { c: CaseStudy; as?: 'h1' | 'h2'; id?: string }) {
  if (c.titleStyle === 'editorial') {
    return (
      <Tag className="case-title case-title--editorial" id={id}>
        <span className="case-title-line">
          <SplitText text={c.title[0]} />
        </span>{' '}
        <span className="case-title-line case-title-line--italic">
          <SplitText text={c.title[1]} offset={c.title[0].length} />
        </span>
      </Tag>
    )
  }
  let offset = 0
  return (
    <Tag className="case-title case-title--display" id={id}>
      {c.title.map((l) => {
        const line = (
          <span className="case-title-line" key={l}>
            <SplitText text={l} offset={offset} />
          </span>
        )
        offset += l.length
        return line
      })}
    </Tag>
  )
}

/**
 * The cover content: wordmark, title, tags, the way in, and, on the case
 * page, one line saying what it is. The gallery panels stay sparse, as in
 * the reference.
 */
export function CoverContent({
  c,
  as = 'h2',
  id,
  button = true,
  line = true,
}: {
  c: CaseStudy
  as?: 'h1' | 'h2'
  id?: string
  button?: boolean
  line?: boolean
}) {
  return (
    <div className="case-cover__content">
      <span className="case-brand" style={{ ['--k' as string]: 0 }}>
        {c.brand}
      </span>
      <div className="no-hinge">
        <CaseTitle c={c} as={as} id={id} />
      </div>
      {line && (
        <p className="case-what" style={{ ['--k' as string]: 2 }}>
          {c.what}
        </p>
      )}
      <p className="case-tags" style={{ ['--k' as string]: 3 }}>
        {c.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </p>
      {button && (
        <Link className="pill" to={caseHref(c)} style={{ ['--k' as string]: 4 }}>
          {c.to ? 'See the product' : 'Deep dive'} <ArrowRight />
        </Link>
      )}
    </div>
  )
}

/**
 * Where a panel sits in the stack. Only the panel in front and the one
 * sliding up behind it animate; the one just underneath stays painted for
 * when you scroll back; the rest are buried and skipped entirely.
 */
type Place = 'front' | 'next' | 'behind' | 'buried' | 'ahead'

const placeOf = (i: number, front: number): Place =>
  i === front ? 'front' : i === front + 1 ? 'next' : i === front - 1 ? 'behind' : i < front ? 'buried' : 'ahead'

// Memoised: when the front panel changes, only the panels whose place changed redraw.
const CasePanel = memo(function CasePanel({ c, place }: { c: CaseStudy; place: Place }) {
  const [ref, seen] = useSeen<HTMLElement>(0.3)
  const { navigate } = useRouter()
  const live = seen && (place === 'front' || place === 'next')

  return (
    <section
      ref={ref}
      className={`case-section is-${place}${seen ? ' is-seen' : ''}`}
      data-layout="split"
      aria-labelledby={`case-${c.slug}`}
      style={{ '--accent': c.accent } as CSSProperties}
    >
      <Frame label={`Case ${c.num}`}>
        <div className="case-cover">
          <CoverContent c={c} id={`case-${c.slug}`} line={false} />
          {/* A mouse shortcut: the title's button is the real link. */}
          <div className="case-media studio" aria-hidden="true" data-cursor="Open" onClick={() => navigate(caseHref(c))}>
            <Showcase kind={c.media} live={live} />
          </div>
        </div>
      </Frame>
    </section>
  )
})

/**
 * Which panel is on top of the stack (the last one whose top has reached the
 * middle of the screen), and whether the stack is what is on screen at all.
 */
function useFront(root: RefObject<HTMLDivElement | null>) {
  const [state, setState] = useState({ front: -1, inView: false })

  useEffect(() => {
    const el = root.current
    if (!el) return
    const panels = [...el.querySelectorAll<HTMLElement>('.case-section')]
    let raf = 0
    const update = () => {
      raf = 0
      const mid = window.innerHeight * 0.5
      let front = -1
      for (let i = 0; i < panels.length; i++) {
        if (panels[i].getBoundingClientRect().top > mid) break
        front = i
      }
      const box = el.getBoundingClientRect()
      const inView = box.top < mid && box.bottom > mid
      setState((s) => (s.front === front && s.inView === inView ? s : { front, inView }))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [root])

  return state
}

export default function CaseStack() {
  const ref = useRef<HTMLDivElement>(null)
  const { front, inView } = useFront(ref)

  /** Scrolls so that panel `i` is the one on top. Every panel is the same height. */
  const go = (i: number) => {
    const el = ref.current
    const first = el?.querySelector<HTMLElement>('.case-section')
    if (!el || !first) return
    const stuck = parseFloat(getComputedStyle(first).top) || 0
    const top = el.getBoundingClientRect().top + window.scrollY + i * first.offsetHeight - stuck
    window.scrollTo({ top: top + 1, behavior: 'smooth' })
  }

  return (
    <div className="case-stack" id="work" ref={ref}>
      <h2 className="sr-only">Selected work</h2>
      {CASES.map((c, i) => (
        <CasePanel key={c.slug} c={c} place={placeOf(i, front)} />
      ))}

      {/* The index down the right edge: where you are in the eleven, and a way to jump.
          Portalled to the body: as a child of the stack it forced a layout on every scroll frame. */}
      {createPortal(
      <nav className={`stack-rail${inView ? ' is-on' : ''}`} aria-label="Projects">
        {CASES.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            className={i === front ? 'is-on' : undefined}
            aria-current={i === front ? 'true' : undefined}
            aria-label={`${c.num} ${c.brand}`}
            tabIndex={inView ? 0 : -1}
            onClick={() => go(i)}
          >
            <span aria-hidden="true">
              {c.num} · {c.brand}
            </span>
          </button>
        ))}
      </nav>,
        document.body,
      )}
    </div>
  )
}
