import { clamp, finePointer, reducedMotion } from './core'

/**
 * Pointer-driven effects, attached once for the whole site by delegation,
 * so no component has to opt in:
 *
 *  - magnetic: pills and icon buttons lean toward the cursor and spring back;
 *  - tilt: a product standing in a studio turns a few degrees toward the cursor.
 *
 * Mouse only. Touch and reduced-motion visitors get neither.
 */

const MAGNETIC = '.pill, .hdr-icon, .explore, .back-pill, .menu-btn, [data-magnetic]'
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function magnetic() {
  let el: HTMLElement | null = null
  let box: DOMRect | null = null

  const release = () => {
    if (!el) return
    const from = el.style.translate || '0px 0px'
    el.style.translate = ''
    el.animate([{ translate: from }, { translate: '0px 0px' }], { duration: 520, easing: EASE })
    el = null
  }

  const over = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const next = (e.target as Element | null)?.closest?.<HTMLElement>(MAGNETIC) ?? null
    if (next === el) return
    release()
    if (!next) return
    el = next
    box = next.getBoundingClientRect()
  }

  const move = (e: PointerEvent) => {
    if (!el || !box) return
    const dx = e.clientX - (box.left + box.width / 2)
    const dy = e.clientY - (box.top + box.height / 2)
    el.style.translate = `${(dx * 0.26).toFixed(1)}px ${(dy * 0.34).toFixed(1)}px`
  }

  document.addEventListener('pointerover', over, { passive: true })
  document.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)
  window.addEventListener('scroll', release, { passive: true })
  return () => {
    release()
    document.removeEventListener('pointerover', over)
    document.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', release)
    window.removeEventListener('scroll', release)
  }
}

function tilt() {
  let stage: HTMLElement | null = null
  let box: DOMRect | null = null
  let rx = 0
  let ry = 0
  let tx = 0
  let ty = 0
  let raf = 0

  const frame = () => {
    rx += (tx - rx) * 0.12
    ry += (ty - ry) * 0.12
    const moving = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.01
    if (stage) {
      const rest = !moving && tx === 0 && ty === 0
      stage.style.transform = rest ? '' : `perspective(1400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
      if (rest) stage = null
    }
    raf = moving ? requestAnimationFrame(frame) : 0
  }
  const run = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const studio = (e.target as Element | null)?.closest?.<HTMLElement>('.studio') ?? null
    const next = studio?.querySelector<HTMLElement>(':scope > .stage') ?? null
    if (next !== stage) {
      // Leaving one product for another: the old one settles at once.
      if (stage) stage.style.transform = ''
      stage = next
      box = studio?.getBoundingClientRect() ?? null
      rx = ry = 0
    }
    if (!stage || !box) {
      tx = ty = 0
      return
    }
    const nx = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1)
    const ny = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1)
    tx = -ny * 3.2
    ty = nx * 5
    run()
  }

  const settle = () => {
    tx = ty = 0
    run()
  }

  document.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', settle)
  window.addEventListener('scroll', settle, { passive: true })
  return () => {
    cancelAnimationFrame(raf)
    if (stage) stage.style.transform = ''
    document.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', settle)
    window.removeEventListener('scroll', settle)
  }
}

export function initPointerEffects() {
  if (!finePointer() || reducedMotion()) return () => {}
  const a = magnetic()
  const b = tilt()
  return () => {
    a()
    b()
  }
}
