import { useEffect, useRef } from 'react'
import { finePointer, reducedMotion } from './core'

/**
 * A ring that trails the mouse. Over links it swells; over anything marked
 * `data-cursor="View"` it becomes a black disc carrying that word, which is
 * how the site says what a click (or a drag) will do before you do it.
 *
 * The real cursor stays, except on those labelled areas. Mouse only.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !finePointer() || reducedMotion()) return
    const label = el.querySelector<HTMLElement>('.cursor__label')!
    const root = document.documentElement

    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let shown = false
    let text = ''
    let link = false

    const frame = () => {
      x += (tx - x) * 0.24
      y += (ty - y) * 0.24
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.15 ? requestAnimationFrame(frame) : 0
    }

    const read = (t: Element | null) => {
      const next = t?.closest?.('[data-cursor]')?.getAttribute('data-cursor') ?? ''
      if (next !== text) {
        text = next
        if (next) label.textContent = next
        el.classList.toggle('is-label', !!next)
      }
      const nextLink = !next && !!t?.closest?.('a, button, [role="button"], summary')
      if (nextLink !== link) {
        link = nextLink
        el.classList.toggle('is-link', link)
      }
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!shown) {
        shown = true
        x = tx
        y = ty
        el.classList.add('is-on')
      }
      read(e.target as Element | null)
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const hide = () => {
      shown = false
      el.classList.remove('is-on')
    }
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')

    root.classList.add('has-cursor')
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    root.addEventListener('pointerleave', hide)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('has-cursor')
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerup', up)
      root.removeEventListener('pointerleave', hide)
    }
  }, [])

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span className="cursor__ring" />
      <span className="cursor__label" />
    </div>
  )
}
