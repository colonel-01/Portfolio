const turn = Math.PI / 2 // semicircle of radius half a cell pitch
const column = 6 + turn
const trail = 12
const intensities = ['#101B29', '#172B42', '#20535B', '#278A87', '#54D6D0']
const colours = ['#101B29', '#20535B', '#278A87', '#54D6D0', '#A0EEE6']

// Keep each calendar date in its original column and weekday. Only the
// order of traversal changes. The last week can end before Saturday.
export function calendarPath(days: number) {
  const path = []
  let distance = 0
  for (let week = 0; week * 7 < days; week++) {
    const size = Math.min(7, days - week * 7)
    const down = week % 2 === 0
    for (let row = 0; row < size; row++) {
      const y = down ? row : size - row - 1
      distance = week * column + (down ? y : 6 - y)
      path.push({x: week, y, day: week * 7 + y, distance})
    }
  }
  return path
}

// Arc length, not cell index, drives the head, so it never accelerates at a bend.
export function position(distance: number) {
  const x = Math.floor(distance / column)
  const along = distance - x * column
  const direction = x % 2 === 0 ? 1 : -1
  if (along <= 6) return [x, direction === 1 ? along : 6 - along]
  const angle = 2 * (along - 6)
  return [x + .5 - .5 * Math.cos(angle), (direction === 1 ? 6 : 0) + direction * .5 * Math.sin(angle)]
}

export function calendarPainter(canvas: HTMLCanvasElement, levels: string, palette = intensities) {
  const path = calendarPath(levels.length)
  const end = path[path.length - 1].distance
  const cols = Math.ceil(levels.length / 7)
  const ctx = canvas.getContext('2d')
  if (!ctx || typeof Path2D === 'undefined') return
  const pitch = Math.min(32, Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 2) / cols))
  canvas.width = cols * pitch
  canvas.height = 8 * pitch
  ctx.setTransform(pitch, 0, 0, pitch, pitch / 2, pitch)
  const stamp = new Path2D()
  if (stamp.roundRect) stamp.roundRect(-.398, -.398, .796, .796, .14)
  else stamp.rect(-.398, -.398, .796, .796)
  const cell = (x: number, y: number, colour: string, alpha = 1) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = colour
    ctx.translate(x,y)
    ctx.fill(stamp)
    ctx.translate(-x,-y)
  }

  // Cache the settled layer; only the moving head and tail change each frame.
  for (const {x,y} of path) cell(x,y,colours[0])
  const base = document.createElement('canvas')
  base.width = canvas.width
  base.height = canvas.height
  const cache = base.getContext('2d')
  if (!cache) return
  cache.drawImage(canvas, 0, 0)
  cache.setTransform(ctx.getTransform())
  let visited = 0
  return (progress: number, dissolve: number) => {
    const head = progress * end
    while (visited < path.length && path[visited].distance <= head) {
      const {x,y,day} = path[visited++]
      cache.fillStyle = palette[Number(levels[day])]
      cache.translate(x,y)
      cache.fill(stamp)
      cache.translate(-x,-y)
    }
    ctx.globalAlpha = 1
    ctx.clearRect(-.5,-1,cols,8)
    ctx.drawImage(base, -.5,-1,cols,8)
    if (dissolve >= 1) return
    const opacity = 1 - dissolve
    for (let i = visited - 1; i >= 0; i--) {
      const {x,y,distance} = path[i]
      const age = head - distance
      if (age > trail) break
      const falloff = 1 - age / trail
      const strength = falloff * falloff * (3 - 2 * falloff)
      cell(x,y,colours[1],opacity * Math.min(1,strength * 3))
      cell(x,y,colours[2],opacity * strength)
      cell(x,y,colours[3],opacity * strength ** 1.6)
    }
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = .4
    for (let n = 0; n < trail && head > n; n++) {
      ctx.globalAlpha = opacity * (1 - n / trail) ** 1.6
      ctx.strokeStyle = colours[n < 5 ? 3 : 2]
      ctx.beginPath()
      for (let j = 0; j <= 8; j++) {
        const [x,y] = position(Math.max(0,head - n - j / 8))
        ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    const [x,y] = position(head)
    ctx.shadowColor = '#54D6D0'
    ctx.shadowBlur = pitch * .8
    cell(x,y,colours[4],opacity)
    ctx.shadowBlur = 0
  }
}
