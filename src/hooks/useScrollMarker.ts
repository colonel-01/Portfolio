import { useEffect, useState } from 'react'

// A single marker line works with both tall sections and closely spaced events.
// Only the active ID enters React state, never the scroll position.
export function useScrollMarker(selector: string, fraction: number) {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(selector))
    let previous = ''
    let frame = 0
    let positions: number[] = []
    let end = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      let id = ''
      for (let i = 0; i < positions.length; i++) {
        if (y < end && y < positions[i]) break
        id = items[i].id
      }
      if (id !== previous) {
        previous = id
        setCurrent(id)
      }
    }
    // Markers are in normal flow, outside transformed artwork. Recalculate
    // after layout changes, never force geometry reads in the scroll loop.
    const measure = () => {
      const offset = scrollY - innerHeight * fraction
      positions = items.map(item => item.getBoundingClientRect().top + offset)
      end = document.documentElement.scrollHeight - innerHeight - 2
      if (!frame) update()
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    items.forEach(item => observer.observe(item))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(frame)
    }
  }, [selector, fraction])
  return current
}
