import { useEffect, useRef } from 'react'
import { clamp, reducedMotion, scroll } from './core'

/**
 * A line of poster type that never stops, and listens to the scroll. It
 * drifts on its own, speeds up with the page, leans into the movement, and
 * turns around when you scroll the other way.
 *
 * Runs only while it is on screen.
 */
export default function Marquee({ items, className = '', outline = false }: { items: string[]; className?: string; outline?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    const tr = track.current
    if (!el || !tr || reducedMotion()) return

    let raf = 0
    let x = 0
    let dir = -1
    let lean = 0
    let width = 0
    let last = 0

    const measure = () => {
      width = tr.firstElementChild?.getBoundingClientRect().width ?? 0
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(tr)

    const frame = (t: number) => {
      const dt = Math.min(48, t - last) / 16.67
      last = t
      const v = scroll.v
      if (Math.abs(v) > 1) dir = v > 0 ? -1 : 1
      x += dir * (0.9 + Math.min(40, Math.abs(v)) * 0.55) * dt
      if (width) x = ((x % width) - width) % width
      lean += (clamp(v * 0.35, -9, 9) - lean) * 0.12
      tr.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${(-lean).toFixed(2)}deg)`
      raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      raf = 0
      if (e.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(el)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  // Enough copies of the phrase that one run is wider than any screen.
  const run = Array.from({ length: 4 }, () => items).flat()

  return (
    <div className={`mq${outline ? ' mq--outline' : ''} ${className}`.trim()} ref={host} aria-hidden="true">
      <div className="mq__track" ref={track}>
        {[0, 1].map((copy) => (
          <span className="mq__run" key={copy}>
            {run.map((w, i) => (
              <span className="mq__word" key={i}>
                {w}
                <i>✦</i>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
