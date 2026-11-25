/**
 * Shared motion plumbing: one scroll tracker for the whole site, plus the
 * two checks every effect makes before it runs.
 *
 * Everything built on this writes only `transform`, `translate` or
 * `opacity`, and every loop stops itself when it has nothing left to move.
 */

export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scroll position and smoothed velocity (px per 60 Hz frame; positive is down). */
export const scroll = { y: 0, v: 0 }

const subs = new Set<() => void>()
let raf = 0
let lastY = 0
let lastT = 0
let still = 0

function tick(t: number) {
  const y = window.scrollY
  const dt = Math.max(1, t - lastT)
  const inst = ((y - lastY) / dt) * 16.67
  lastT = t
  lastY = y
  scroll.y = y
  scroll.v += (inst - scroll.v) * 0.16
  still = inst === 0 && Math.abs(scroll.v) < 0.05 ? still + 1 : 0
  if (still > 12) {
    scroll.v = 0
    raf = 0
  } else raf = requestAnimationFrame(tick)
  for (const fn of subs) fn()
}

function wake() {
  if (raf) return
  lastT = performance.now()
  lastY = window.scrollY
  still = 0
  raf = requestAnimationFrame(tick)
}

if (typeof window !== 'undefined') window.addEventListener('scroll', wake, { passive: true })

/** Runs `fn` on every frame while the page is scrolling, and once more as it comes to rest. */
export function onScrollFrame(fn: () => void) {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
