import { useEffect, useRef } from 'react'
import { makeBrush } from '../effects/graphite'

import graphite from '../graphite.webp'
import { beginStroke, drawPastels, makePastels, type Point, type Stroke } from '../effects/pastel'

export function useSketch(active: boolean, reduced: boolean) {
  const image = useRef<HTMLImageElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const cache = useRef<{
    texture: HTMLImageElement
    pastels: ReturnType<typeof makePastels>
    brush?: HTMLCanvasElement
  } | null>(null)
  useEffect(() => {
    const photo = image.current
    const canvas = overlay.current
    const ctx = canvas?.getContext('2d')
    if (!active || !photo || !canvas || !ctx) return

    let frame = 0
    let previous: Point | undefined
    let pending: Point | undefined
    let exitTime = 0
    let trail: Point[] = []
    let input: PointerEvent | undefined
    let brush: HTMLCanvasElement | undefined
    let radius = 0
    const tools = cache.current ??= { texture: new Image(), pastels: makePastels() }
    const { texture, pastels } = tools
    const loadTexture = () => {
      if (texture.src) return
      texture.decoding = 'async'
      texture.src = graphite
    }
    let strokes: Stroke[] = []

    const prepare = () => {
      if (!photo.naturalWidth) return
      const cap = innerWidth < 600 || document.documentElement.classList.contains('economy') ? 512 : 720
      const width = Math.min(cap, Math.round(photo.clientWidth * Math.min(devicePixelRatio, 1.5)))
      if (!width) return
      const height = Math.round(width * photo.naturalHeight / photo.naturalWidth)
      if (brush && width === canvas.width) return
      canvas.width = width
      canvas.height = height
      radius = Math.round(width * 0.11)
      if (tools.brush?.width !== radius * 2) tools.brush = makeBrush(radius)
      brush = tools.brush
      previous = pending = undefined
      trail = []
      strokes = []
    }

    // Repaint only during a live gesture or its short decay. The mask is
    // composed first, then intersected with the transparent pencil layer.
    const render = (now: number) => {
      frame = 0
      if (!brush) return
      if (input) {
        // Coalesce high-frequency pen/mouse events and read geometry once.
        const bounds = canvas.getBoundingClientRect()
        pending = {
          x: (input.clientX - bounds.left) * canvas.width / bounds.width,
          y: (input.clientY - bounds.top) * canvas.height / bounds.height,
          time: now,
        }
        input = undefined
      }
      if (pending) {
        const start = previous ?? pending
        const dx = pending.x - start.x
        const dy = pending.y - start.y
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (radius * 0.24)))
        for (let i = 1; i <= steps; i++) {
          trail.push({ x: start.x + dx * i / steps, y: start.y + dy * i / steps, time: now })
        }
        const last = strokes.at(-1)
        const distance = last ? Math.hypot(pending.x - last.x, pending.y - last.y) : 0
        if (!last || !previous || distance > radius * 0.33) {
          const count = previous ? Math.max(1, Math.ceil(distance / (radius * 0.45))) : 1
          for (let i = 1; i <= count; i++) {
            const t = i / count
            strokes.push(beginStroke({
              x: last ? last.x + (pending.x - last.x) * t : pending.x,
              y: last ? last.y + (pending.y - last.y) * t : pending.y,
              time: now - 16,
            }, dx, dy))
          }
        }
        previous = pending
        pending = undefined
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const release = exitTime ? Math.max(0, 1 - (now - exitTime) / 440) : 1
      trail = trail.filter(p => now - p.time < 1050).slice(-90)
      strokes = strokes.filter(s => now - s.time < 1150).slice(-28)
      if (release <= 0 || (!trail.length && !strokes.length)) {
        strokes = []
        trail = []
        previous = undefined
        return
      }
      ctx.globalCompositeOperation = 'source-over'
      for (const p of trail) {
        ctx.globalAlpha = Math.min(1, (1050 - (now - p.time)) / 800) ** 2
        ctx.drawImage(brush, p.x - radius, p.y - radius)
      }
      ctx.globalCompositeOperation = 'source-in'
      ctx.globalAlpha = 0.64
      if (texture.complete && texture.naturalWidth) ctx.drawImage(texture, 0, 0, canvas.width, canvas.height)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'source-over'
      drawPastels(ctx, pastels, strokes, radius, now, reduced)
      // Clip even the longest bristles to the real portrait, then release
      // the whole illustration as one layer instead of fading each overlap.
      ctx.globalCompositeOperation = 'destination-in'
      ctx.globalAlpha = Math.min(1, release)
      ctx.drawImage(photo, 0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 1
      if (!reduced) frame = requestAnimationFrame(render)
    }

    const paint = (event: PointerEvent) => {
      if (!event.isPrimary || !photo.naturalWidth) return
      loadTexture()
      if (!brush) prepare()
      if (!brush || !radius) return
      if (exitTime || reduced) previous = undefined
      exitTime = 0
      if (reduced) {
        trail = []
        strokes = []
      }
      input = event
      if (!frame) frame = requestAnimationFrame(render)
    }
    const leave = () => {
      exitTime = performance.now()
      previous = undefined
      if (reduced) {
        input = pending = undefined
        trail = []
        strokes = []
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
    const events = new AbortController()
    const options = { signal: events.signal, passive: true }
    canvas.addEventListener('pointerenter', loadTexture, options)
    canvas.addEventListener('pointerdown', paint, options)
    canvas.addEventListener('pointermove', paint, options)
    canvas.addEventListener('pointerleave', leave, options)
    canvas.addEventListener('pointercancel', leave, options)
    canvas.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave() }, options)
    const resize = new ResizeObserver(prepare)
    resize.observe(photo)
    return () => {
      cancelAnimationFrame(frame)
      events.abort()
      resize.disconnect()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [active, reduced])
  return { image, overlay }
}
