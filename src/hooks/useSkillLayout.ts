import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from '../effects/scroll'

type Tile = { el: HTMLButtonElement; x: number; y: number; w: number; h: number }
const clamp = (x: number, max: number) => Math.max(0, Math.min(x, max))
const render = (t: Tile) => {
  t.el.style.translate = t.x + 'px ' + t.y + 'px'
}

// Pack the measured labels rather than guessing their lengths in characters.
// Prefer low free space, but allow each tile to drift towards its own anchor.
function pack(nodes: HTMLButtonElement[], width: number) {
  const compact = width < 720
  const margin = compact ? 6 : 12
  const gap = compact ? 14 : 32
  const tiles: Tile[] = []
  let bottom = 0
  for (const [i, el] of nodes.entries()) {
    const w = el.offsetWidth,
      h = el.offsetHeight
    const limit = width - margin - w
    const anchor = margin + ((i * 0.618 + 0.047) % 1) * (limit - margin)
    let best = Infinity,
      x = margin,
      y = margin
    for (let left = margin; left <= limit; left += compact ? 4 : 8) {
      let top = margin + Math.round((compact ? 10 : 42) * ((0.371 * i + 0.24) % 1))
      for (const t of tiles) {
        if (left < t.x + t.w + gap && left + w + gap > t.x) top = Math.max(top, t.y + t.h + gap)
      }
      const score = top + Math.abs(anchor - left) * (compact ? 0.08 : 0.28)
      if (score < best) {
        best = score
        x = left
        y = top
      }
    }
    tiles.push({ el, x, y, w, h })
    bottom = Math.max(bottom, y + h)
  }
  return { tiles, height: bottom + margin }
}

export function useSkillLayout() {
  const field = useRef<HTMLDivElement>(null)
  const reset = useRef(() => {})
  useLayoutEffect(() => {
    const root = field.current!
    const nodes = Array.from(root.querySelectorAll('button'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0,
      height = 0,
      frame = 0
    let tiles: Tile[] = []
    let drag: { tile: Tile; id: number; x: number; y: number; time: number; vx: number; vy: number } | null =
      null

    const layout = () => {
      cancelAnimationFrame(frame)
      drag = null
      root.classList.add('packed')
      width = root.clientWidth
      const result = pack(nodes, width)
      tiles = result.tiles
      height = result.height
      root.style.height = height + 'px'
      tiles.forEach(render)
    }
    reset.current = layout
    layout()
    let disposed = false
    const observer = new ResizeObserver(() => {
      if (
        width !== root.clientWidth ||
        tiles.some((t) => t.w !== t.el.offsetWidth || t.h !== t.el.offsetHeight)
      ) {
        layout()
        ScrollTrigger.refresh()
      }
    })
    observer.observe(root)
    nodes.forEach((node) => observer.observe(node))
    document.fonts.ready.then(() => {
      if (!disposed) layout()
    })

    // Swept axis checks keep even a very fast drag from tunnelling through a label.
    function move(tile: Tile, dx: number, dy: number) {
      const pad = width < 720 ? 6 : 12
      const gap = width < 720 ? 12 : 22
      let x = pad + clamp(tile.x + dx - pad, width - tile.w - 2 * pad)
      for (const b of tiles) {
        if (b === tile || tile.y + tile.h + gap <= b.y || tile.y >= b.y + b.h + gap) continue
        if (tile.x < b.x) x = Math.min(x, b.x - tile.w - gap)
        else x = Math.max(x, b.x + b.w + gap)
      }
      let y = pad + clamp(tile.y + dy - pad, height - tile.h - 2 * pad)
      for (const b of tiles) {
        if (b === tile || x + tile.w + gap <= b.x || x >= b.x + b.w + gap) continue
        if (tile.y < b.y) y = Math.min(y, b.y - tile.h - gap)
        else y = Math.max(y, b.y + b.h + gap)
      }
      const delta = [x - tile.x, y - tile.y]
      tile.x = x
      tile.y = y
      render(tile)
      return delta
    }
    const events = new AbortController()
    const options = { signal: events.signal }
    const target = (el: EventTarget | null) => tiles.find((t) => el instanceof Node && t.el.contains(el))
    root.addEventListener(
      'keydown',
      (e) => {
        const tile = target(e.target)
        if (!tile || !e.key.startsWith('Arrow') || reduced.matches) return
        e.preventDefault()
        cancelAnimationFrame(frame)
        const step = e.shiftKey ? 24 : 8
        move(
          tile,
          e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0,
          e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0,
        )
      },
      options,
    )
    root.addEventListener(
      'pointerdown',
      (e) => {
        const tile = target(e.target)
        if (!tile || drag || e.button !== 0 || reduced.matches || e.pointerType === 'touch') return
        cancelAnimationFrame(frame)
        tile.el.setPointerCapture(e.pointerId)
        drag = { tile, id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, vx: 0, vy: 0 }
      },
      options,
    )
    root.addEventListener(
      'pointermove',
      (e) => {
        if (!drag || drag.id !== e.pointerId) return
        const [dx, dy] = move(drag.tile, e.clientX - drag.x, e.clientY - drag.y)
        const dt = Math.max(8, e.timeStamp - drag.time)
        Object.assign(drag, { x: e.clientX, y: e.clientY, time: e.timeStamp, vx: dx / dt, vy: dy / dt })
      },
      options,
    )
    root.addEventListener(
      'lostpointercapture',
      (e) => {
        if (!drag || drag.id !== e.pointerId) return
        const { tile, time } = drag
        let { vx, vy } = drag
        drag = null
        if (
          e.timeStamp - time > 85 ||
          width < 720 ||
          reduced.matches ||
          document.documentElement.classList.contains('economy')
        )
          return
        let last = performance.now()
        const glide = (now: number) => {
          const dt = Math.min(32, Math.max(1, now - last))
          last = now
          const [dx, dy] = move(tile, vx * dt, vy * dt)
          const damping = Math.exp(-dt / 76)
          vx *= Math.abs(dx - vx * dt) > 0.01 ? -0.2 : damping
          vy *= Math.abs(dy - vy * dt) > 0.01 ? -0.2 : damping
          if (Math.hypot(vx, vy) > 0.018 && !reduced.matches) frame = requestAnimationFrame(glide)
        }
        frame = requestAnimationFrame(glide)
      },
      options,
    )
    return () => {
      disposed = true
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return { field, reset }
}
