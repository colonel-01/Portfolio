import { useEffect, useRef } from 'react'
import { gsap } from '../effects/scroll'

// Movement never enters React state. The hand stays close to the hit point;
// the much larger pool of light trails further behind it.
export function usePointer(reduced: boolean) {
  const hand = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const cursor = hand.current
    const pool = light.current
    if (!cursor || !pool || reduced) return
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const root = document.documentElement
    const follow = (node: HTMLElement, duration: number) => {
      const x = gsap.quickTo(node, 'x', { duration, ease: 'power3.out' })
      const y = gsap.quickTo(node, 'y', { duration, ease: 'power3.out' })
      return (px: number, py: number) => { x(px); y(py) }
    }
    const moveCursor = follow(cursor, 0.085)
    const moveLight = follow(pool, .46)
    let frame = 0
    let latest: PointerEvent | undefined
    let current: Element | null = null
    let timer: number | undefined
    const fade = () => {
      pool.classList.remove('lit')
    }
    const hide = () => {
      cancelAnimationFrame(frame)
      frame = 0
      latest = undefined
      root.classList.remove('custom-pointer')
      cursor.classList.remove('pressed', 'over')
      window.clearTimeout(timer)
      fade()
    }
    const render = () => {
      frame = 0
      const event = latest!
      latest = undefined
      const { clientX: x, clientY: y } = event
      if (!root.classList.contains('custom-pointer')) {
        gsap.set(cursor, { x, y })
        root.classList.add('custom-pointer')
      }
      cursor.classList.toggle('over', event.target instanceof Element &&
        !!event.target.closest('a,button,summary'))
      moveCursor(x, y)
      if (root.classList.contains('economy')) return
      const section = event.target instanceof Element && event.target.closest('section')
      if (!section || section.classList.contains('hero')) return fade()
      if (current !== section) {
        current = section
        const colors = getComputedStyle(section)
        pool.style.setProperty('--hot', colors.getPropertyValue('--bloom'))
        pool.style.setProperty('--cold', colors.getPropertyValue('--veil'))
      }
      if (!pool.classList.contains('lit')) {
        if (getComputedStyle(pool).opacity === '0') gsap.set(pool, { x, y })
        pool.classList.add('lit')
      }
      moveLight(x, y)
      window.clearTimeout(timer)
      timer = window.setTimeout(fade, 620)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return hide()
      latest = event
      if (!frame) frame = requestAnimationFrame(render)
    }
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return hide()
      cursor.classList.add('pressed')
    }
    const up = () => cursor.classList.remove('pressed')
    const events = new AbortController()
    const options = { signal: events.signal, passive: true }
    const bind = () => {
      hide()
      if (fine.matches) {
        window.addEventListener('pointermove', move, options)
        window.addEventListener('pointerdown', down, options)
        window.addEventListener('pointerup', up, options)
        window.addEventListener('pointercancel', hide, options)
      } else {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerdown', down)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', hide)
      }
    }
    bind()
    window.addEventListener('blur', hide, options)
    window.addEventListener('keydown', hide, options)
    document.documentElement.addEventListener('pointerleave', hide, options)
    fine.addEventListener('change', bind, options)
    return () => {
      events.abort()
      hide()
      gsap.killTweensOf([cursor, pool])
    }
  }, [reduced])
  return { hand, light }
}
