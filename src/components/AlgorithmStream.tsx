import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useVisibility } from '../hooks/useVisibility'
import { drawAlgorithm, exhibits } from '../effects/algorithms'

const pitch = 288
const length = exhibits.length * pitch

export function AlgorithmStream() {
  const strip = useRef<HTMLCanvasElement>(null)
  const visible = useVisibility(strip)
  const [paused, setPaused] = useState(false)
  const hover = useRef(false)
  const offset = useRef(0)
  const drag = useRef<number | null>(null)
  const clock = useRef(0)
  const paint = useRef(() => {})

  useEffect(() => {
    if (!visible) return
    const canvas = strip.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const economy = document.documentElement.classList.contains('economy')
    let palette: string[] = []
    let frame = 0,
      last = 0,
      span = 0
    const draw = () => {
      ctx.clearRect(0, 0, span, 216)
      const x = ((offset.current % length) + length) % length
      for (let i = Math.floor(x / pitch); i * pitch < x + span; i++) {
        const n = i % exhibits.length
        ctx.save()
        ctx.translate(i * pitch - x + 19, 0)
        drawAlgorithm(
          ctx,
          n,
          motion.matches ? (n === 7 ? 0.5 : 0.94) : (clock.current % (4100 + n * 190)) / (4100 + n * 190),
          palette,
        )
        ctx.fillStyle = palette[1]
        ctx.fillRect(269, 12, 1, 184)
        ctx.fillStyle = palette[0]
        ctx.font = '650 18px "DM Sans Variable",sans-serif'
        ctx.fillText(exhibits[n][0], 125, 174)
        ctx.fillStyle = palette[6]
        ctx.font = '13px "DM Sans Variable",sans-serif'
        ctx.fillText(exhibits[n][1], 125, 198)
        ctx.restore()
      }
    }
    paint.current = draw
    const resize = () => {
      const dpr = Math.min(economy ? 1 : 2, devicePixelRatio)
      span = canvas.clientWidth
      canvas.width = Math.ceil(span * dpr)
      canvas.height = 216 * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const styles = getComputedStyle(canvas)
      palette = ['text', 'line', 'accent', 'teal', 'amber', 'scene', 'muted'].map((k) =>
        styles.getPropertyValue('--' + k).trim(),
      )
      draw()
    }
    const animate = (now: number) => {
      if (economy && now - last < 32) {
        frame = requestAnimationFrame(animate)
        return
      }
      const dt = last ? Math.min(64, now - last) : 0
      clock.current += dt
      if (drag.current === null) offset.current += dt * (hover.current ? 0.009 : 0.036)
      draw()
      last = now
      frame = requestAnimationFrame(animate)
    }
    const start = () => {
      cancelAnimationFrame(frame)
      resize()
      if (!paused && !motion.matches) frame = requestAnimationFrame(animate)
    }
    const layout = new ResizeObserver(resize)
    layout.observe(canvas)
    const theme = new MutationObserver(resize)
    theme.observe(canvas.closest('main')!, { attributes: true, attributeFilter: ['data-theme'] })
    motion.addEventListener('change', start)
    start()
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', start)
      layout.disconnect()
      theme.disconnect()
    }
  }, [visible, paused])

  const move = (dx: number) => {
    offset.current += dx
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) paint.current()
  }
  return (
    <div className="algo-stream">
      <div className="stream-nav">
        <span>Algorithms in motion</span>
        <button aria-label="Previous algorithm" onClick={() => move(-pitch)}>
          <ArrowLeft />
        </button>
        <button
          className="run"
          aria-label={paused ? 'Play algorithms' : 'Pause algorithms'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <button aria-label="Next algorithm" onClick={() => move(pitch)}>
          <ArrowRight />
        </button>
      </div>
      <canvas
        ref={strip}
        aria-hidden="true"
        onPointerEnter={(e) => {
          hover.current = e.pointerType === 'mouse'
        }}
        onPointerLeave={() => {
          hover.current = false
        }}
        onPointerDown={(e) => {
          drag.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return
          move(drag.current - e.clientX)
          drag.current = e.clientX
        }}
      />
      <ol className="sr-only">
        {exhibits.map(([name, description]) => (
          <li key={name}>
            {name}: {description}
          </li>
        ))}
      </ol>
    </div>
  )
}
