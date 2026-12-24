// Bake dry bristles once, then progressively expose each mark along its
// own tangent. No random numbers or pixel readbacks in the animation loop.
const pigments = ['#52ddec', '#9fbfff', '#b7a5ee', '#d2f5ff', '#edb782']
const length = 256
const height = 96

export function makePastels() {
  return pigments.map((color, index) => {
    const strip = document.createElement('canvas')
    strip.width = length
    strip.height = height
    const ink = strip.getContext('2d')!
    ink.strokeStyle = color
    ink.lineCap = 'round'
    const bend = index % 2 ? -36 : 36
    for (let n = 0; n < 68; n++) {
      const offset = (Math.random() - 0.5) * (n < 55 ? 26 : 50)
      const start = Math.random() ** 2 * 68
      const end = length - Math.random() ** 2 * 90
      ink.lineWidth = n < 55 ? 1.4 + Math.random() * 2 : 1
      ink.globalAlpha = 0.16 + Math.random() * 0.57
      ink.beginPath()
      for (let x = start; x <= end; x += 4) {
        const t = x / length
        const taper = Math.sin(Math.PI * t)
        const y = height / 2 + bend * (taper - 0.5) + offset * (0.16 + taper) + Math.random() * 2
        ink.lineTo(x, y)
      }
      ink.stroke()
    }
    ink.globalCompositeOperation = 'destination-out'
    ink.globalAlpha = 0.45
    for (let i = 0; i < 1800; i++) {
      ink.fillRect(Math.random() * length, Math.random() * height, 1 + Math.random() * 4, 1)
    }
    return strip
  })
}

export type Point = { x: number; y: number; time: number }
export type Stroke = Point & { angle: number; pigment: number; size: number }

// Spacing follows distance, not pointer event frequency. A short movement
// still draws a complete mark, even on a touch screen.
export function beginStroke(point: Point, dx: number, dy: number): Stroke {
  const direction = Math.atan2(dy, dx)
  const tilt = Math.sin(2 * direction) * 0.32
  const choice = Math.random()
  return {
    ...point,
    angle: -0.67 + tilt + (Math.random() - 0.5) * 0.42,
    pigment: choice < 0.42 ? 0 : choice < 0.7 ? 1 : 2,
    size: 0.76 + Math.random() * 0.51,
  }
}

export function drawPastels(ctx: CanvasRenderingContext2D, strips: HTMLCanvasElement[],
  strokes: Stroke[], radius: number, now: number, reduced: boolean) {
  for (const mark of strokes) {
    const age = reduced ? 350 : Math.max(0, now - mark.time)
    const opacity = reduced ? 1 : Math.max(0, 1 - age / 1150) ** 1.5
    ctx.save()
    ctx.translate(mark.x, mark.y)
    ctx.rotate(mark.angle)
    ctx.scale(radius * mark.size, radius * mark.size)

    function trace(index: number, offset: number, span: number, thickness: number,
      delay: number, duration: number, alpha: number) {
      if (age <= delay) return
      const progress = 1 - (1 - Math.min(1, (age - delay) / duration)) ** 3
      ctx.globalAlpha = opacity * alpha
      ctx.drawImage(strips[index], 0, 0, length * progress, height,
        -span * 0.54, offset - thickness / 2, span * progress, thickness)
    }

    trace(mark.pigment, -0.13, 1.85, 0.64, 0, 230, 0.92)
    ctx.rotate(0.16)
    trace((mark.pigment + 1) % 3, 0.13, 1.42, 0.32, 44, 295, 0.87)
    trace(3, -0.39, 1.22, 0.11, 70, 160, 0.9)
    ctx.rotate(-0.36)
    trace(mark.size > 1.17 ? 4 : 3, 0.27, 1.08, 0.1, 90, 240, 0.84)
    ctx.restore()
  }
}
