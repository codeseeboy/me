import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * Draws a product mockup at its own design size and scales the whole thing
 * to fit its box — both width and height, never above 1:1. The mockup can
 * never spill into a border, whatever the screen.
 *
 * `crop` is the part worth keeping in a narrow box (a phone): that
 * region alone is shown, larger, instead of the whole screen shrunk down.
 */
export function Stage({
  w,
  h,
  pad = 0.05,
  padY = pad,
  crop,
  resting = false,
  onVisible,
  children,
}: {
  w: number
  h: number
  pad?: number
  /** Margin above and below, when it should differ from the sides (not used when cropped). */
  padY?: number
  crop?: [number, number, number, number]
  /** Faded out between two runs of a story. */
  resting?: boolean
  /** Told whether the stage is on screen, so its story can pause when it is not. */
  onVisible?: (visible: boolean) => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ k: 0, narrow: false })

  useEffect(() => {
    const el = ref.current
    if (!el || !onVisible) return
    if (typeof IntersectionObserver === 'undefined') {
      onVisible(true)
      return
    }
    const io = new IntersectionObserver(([e]) => onVisible(e.isIntersecting), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [onVisible])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      if (!W || !H) return
      const narrow = !!crop && W < 560
      const bw = narrow ? crop![2] : w
      const bh = narrow ? crop![3] : h
      const py = narrow ? pad : padY
      setFit({ k: Math.min(1, (W * (1 - pad * 2)) / bw, (H * (1 - py * 2)) / bh), narrow })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h, pad, padY, crop])

  const { k, narrow } = fit
  const style = { transform: `translate(-50%, -50%) scale(${k})`, visibility: k ? 'visible' : 'hidden' } as const

  return (
    <div className={resting ? 'stage is-resting' : 'stage'} ref={ref}>
      {narrow && crop ? (
        <div className="stage__inner stage__inner--crop" style={{ width: crop[2], height: crop[3], ...style }}>
          <div className="stage__shift" style={{ width: w, height: h, left: -crop[0], top: -crop[1] }}>
            {children}
          </div>
        </div>
      ) : (
        <div className="stage__inner" style={{ width: w, height: h, ...style }}>
          {children}
        </div>
      )}
    </div>
  )
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** How long a finished story takes to fade out, and to settle before it plays again. */
const FADE_OUT = 450
const SETTLE = 350

/**
 * Steps a mockup through its story while it is active: 0, 1, 2 … last,
 * holding each for its duration. A finished screen fades out, resets while
 * nobody can see it, and fades back in on step 0 — the way a film loops,
 * never snapping back. `seamless` stories (live numbers) simply wrap.
 *
 * Before it first plays, the mockup shows its last, complete step. When it
 * stops being active it freezes where it is, and carries on from there
 * when it comes back — so nothing jumps while it slides away.
 */
export function useSteps(durations: number[], active: boolean, seamless = false) {
  const last = durations.length - 1
  const [state, setState] = useState({ step: last, resting: false })
  const at = useRef(last)

  useEffect(() => {
    if (reduced()) {
      at.current = last
      setState({ step: last, resting: false })
      return
    }
    if (!active) return

    let t = 0
    const later = (ms: number, fn: () => void) => {
      t = window.setTimeout(fn, ms)
    }
    const show = (step: number, resting = false) => {
      at.current = step
      setState({ step, resting })
    }
    const restart = () => {
      show(at.current, true)
      later(FADE_OUT, () => {
        show(0, true)
        later(SETTLE, () => {
          show(0)
          next()
        })
      })
    }
    const next = () => {
      later(durations[at.current], () => {
        if (at.current < last) show(at.current + 1)
        else if (seamless) show(0)
        else return restart()
        next()
      })
    }

    if (at.current === last && !seamless) restart()
    else {
      show(at.current)
      next()
    }
    return () => window.clearTimeout(t)
    // durations is a constant array per mockup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, last, seamless])

  return state
}

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

/** `on(n)` → true once the story has reached step n. */
export const at = (step: number) => (n: number) => step >= n
