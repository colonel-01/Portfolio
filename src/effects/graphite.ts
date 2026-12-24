export function makeBrush(radius: number) {
  const mask = document.createElement('canvas')
  mask.width = mask.height = radius * 2
  const ctx = mask.getContext('2d')
  if (!ctx) return
  const fill = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)
  fill.addColorStop(0, '#fff')
  fill.addColorStop(0.42, '#ffffff78')
  fill.addColorStop(1, '#ffffff00')
  ctx.strokeStyle = fill
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  // Broken diagonal bristles instead of a hard circular mask.
  for (let i = 0; i < radius * 6; i++) {
    const x = Math.random() * mask.width
    const y = Math.random() * mask.height
    const size = radius * (0.14 + Math.random() * 0.55)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + size, y - size * 0.86)
    ctx.stroke()
  }
  return mask
}

