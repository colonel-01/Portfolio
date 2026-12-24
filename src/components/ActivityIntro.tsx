import { useEffect, useRef } from 'react'
import { calendarPainter } from '../effects/serpentine'

// Partial Fisher–Yates: sample without replacement, once per document.
// This pattern is purely decorative and has no connection to profile data.
function makePattern() {
  const days = Array.from({ length: 53 * 7 }, (_, i) => i)
  const levels = days.map(() => '0')
  for (let i = 0; i < 200; i++) {
    const j = i + Math.floor(Math.random() * (days.length - i))
    ;[days[i], days[j]] = [days[j], days[i]]
    levels[days[i]] = String(1 + Math.floor(Math.random() * 4))
  }
  return levels.join('')
}
const pattern = makePattern()

export type Phase = 'intro' | 'reveal' | 'ready'
type Props = { reduced: boolean; phase: Phase; change: (phase: Phase) => void }

export function ActivityIntro({ reduced, phase, change }: Props) {
  const grid = useRef<HTMLCanvasElement>(null)
  const percent = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (phase === 'ready') return
    const events = new AbortController()
    const skip = () => change('ready')
    // Native hash navigation and scroll restoration are not user skips.
    for (const event of ['wheel', 'touchmove']) {
      window.addEventListener(event, skip, { passive: true, signal: events.signal })
    }
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' || e.key === 'Tab') skip()
      },
      { signal: events.signal },
    )
    let frame = 0
    let timeout = 0
    const paintGrid = phase === 'intro' && calendarPainter(grid.current!, pattern)
    let elapsed = 0
    let last: number | undefined
    const startVisible = () => {
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
      // Background tabs throttle RAF. Start the intro on the first visible frame.
      last = undefined
      if (document.hidden) return
      if (phase === 'reveal') {
        timeout = window.setTimeout(skip, reduced ? 0 : 1480)
        return
      }
      timeout = window.setTimeout(skip, reduced || !paintGrid ? 650 : 3200)
      if (!paintGrid) {
        percent.current!.textContent = '…'
        return
      }
      if (reduced) {
        paintGrid(1, 1)

        return
      }
      const paint = (now: number) => {
        elapsed += now - (last ?? now)
        last = now
        const progress = Math.min(1, elapsed / 2150)
        const dissolve = Math.max(0, Math.min(1, (elapsed - 2150) / 160))
        paintGrid(progress, dissolve)

        percent.current!.textContent = Math.floor(progress * 100) + '%'

        if (elapsed < 2470) frame = requestAnimationFrame(paint)
        else change('reveal')
      }
      frame = requestAnimationFrame(paint)
    }
    document.addEventListener('visibilitychange', startVisible, { signal: events.signal })
    startVisible()
    return () => {
      events.abort()
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
    }
  }, [phase, change, reduced])

  if (phase === 'ready') return null
  return (
    <div className="activity-intro" onClick={() => change('ready')} aria-hidden={phase !== 'intro'}>
      <div className="calendar">
        <canvas ref={grid} aria-hidden="true" />
        <div className="intro-status">
          <span role="status" aria-label="Opening portfolio, introductory animation">
            Portfolio intro
          </span>
          <span ref={percent} aria-hidden="true" hidden={reduced}>
            0%
          </span>
        </div>
      </div>
    </div>
  )
}
