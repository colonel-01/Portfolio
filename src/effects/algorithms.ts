export const exhibits = [
  ['Graph theory', 'Breadth first traversal'],
  ['Circular queue', 'Front and rear advance clockwise'],
  ['Dynamic programming', 'Minimum path sum from above or left'],
  ['Binary tree', 'Search for 5 in a sorted tree'],
  ['Bubble sort', 'Compare adjacent bars and swap'],
  ['Linked list', 'Follow next pointers to the tail'],
  ['Recursion', 'Depth first calls and returns'],
  ['Stack & queue', 'Last in first out vs first in first out'],
  ['Pathfinding', 'Breadth first search around obstacles'],
  ['Sliding window', 'Rolling sum of three values'],
]

type Point = [number, number]
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const graph: Point[] = [
  [24, 68],
  [76, 23],
  [70, 114],
  [131, 63],
  [166, 16],
  [174, 118],
  [227, 64],
]
const tree: Point[] = [
  [125, 15],
  [67, 68],
  [184, 68],
  [32, 124],
  [100, 124],
  [150, 124],
  [218, 124],
]
const edges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [3, 5],
  [3, 6],
  [4, 6],
  [5, 6],
]
const branches = edges.slice(0, 5).concat([[2, 6]])
const values = [4, 2, 6, 1, 3, 5, 7]
const calls = [0, 1, 3, 1, 4, 1, 0, 2, 5, 2, 6, 2, 0]
const bars = [5, 2, 7, 3, 6, 1, 4]
const swaps: { order: number[]; i: number; swap: boolean }[] = []
for (let end = bars.length - 1; end > 0; end--) {
  for (let i = 0; i < end; i++) {
    const swap = bars[i] > bars[i + 1]
    swaps.push({ order: [...bars], i, swap })
    if (swap) [bars[i], bars[i + 1]] = [bars[i + 1], bars[i]]
  }
}
swaps.push({ order: bars, i: -2, swap: false })

const costs = [2, 3, 1, 5, 6, 2, 4, 2, 5, 3, 2, 6, 7, 1, 1, 4, 1, 3, 3, 4, 2, 5, 3, 1]
const sums: number[] = []
const parent: number[] = []
for (let i = 0; i < costs.length; i++) {
  const left = i % 6 ? sums[i - 1] : Infinity
  const above = sums[i - 6] ?? Infinity
  sums.push(costs[i] + (i ? Math.min(left, above) : 0))
  parent.push(left < above ? i - 1 : i - 6)
}

export const walls = new Set([3, 13, 23, 33, 16, 26, 36, 46, 52, 56, 58, 28, 40])
export const search = [0]
const previous = new Map<number, number>()
for (const i of search) {
  if (i === 59) break
  for (const j of [i + 1, i + 10, i - 1, i - 10]) {
    if (j < 0 || j >= 60 || Math.abs((i % 10) - (j % 10)) > 1 || walls.has(j) || search.includes(j)) continue
    previous.set(j, i)
    search.push(j)
  }
}
export const route = [59]
while (previous.has(route[0])) route.unshift(previous.get(route[0])!)
const array = [3, 5, 2, 4, 1, 6, 2]
const smooth = (x: number) => x * x * (3 - 2 * x)

// Each drawing uses a 250 × 144 coordinate space and an independent phase.
export function drawAlgorithm(c: CanvasRenderingContext2D, index: number, t: number, palette: string[]) {
  const [ink, dim, blue, teal, gold, base] = palette
  function line([x, y]: Point, [u, v]: Point, color = dim, w = 1.5) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  function label(value: string | number, x: number, y: number, color = ink) {
    c.fillStyle = color
    c.fillText(String(value), x, y)
  }
  function dot([x, y]: Point, color: string, value?: number) {
    c.beginPath()
    c.arc(x, y, 12, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
    if (value != null) label(value, x, y + 1, base)
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  c.font = '600 13px system-ui'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (index === 0 || index === 3 || index === 6) {
    const points = index === 0 ? graph : tree
    const order = index === 0 ? range(7) : index === 3 ? [0, 2, 5] : calls
    const k = Math.min(order.length - 1, Math.floor(t * (order.length + 1)))
    const visited = order.slice(0, k + 1)
    const stack = [order[k]]
    while (stack[0]) stack.unshift(Math.floor((stack[0] - 1) / 2))
    const lit = index === 6 ? stack : visited
    for (const [a, b] of index === 0 ? edges : branches) {
      const on = lit.includes(a) && lit.includes(b) && (index !== 0 || a === [-1, 0, 0, 1, 1, 2, 3][b])
      line(points[a], points[b], on ? teal : dim, on ? 2.5 : 1.5)
    }
    points.forEach((point, i) =>
      dot(point, i === order[k] ? gold : lit.includes(i) ? teal : blue, index === 3 ? values[i] : i),
    )
    if (index === 6) label(stack.join(' › '), 125, 94)
  } else if (index === 1) {
    const p = t * 10,
      step = Math.floor(p),
      f = p - step
    const ring = (n: number, r = 56): Point => [
      125 + r * Math.sin((n * Math.PI) / 5),
      72 - r * Math.cos((n * Math.PI) / 5),
    ]
    for (let i = 0; i < 10; i++) {
      const j = (i - step + 10) % 10
      c.globalAlpha = j === 0 ? 1 - Math.min(1, f * 2) : j === 5 ? Math.max(0, f * 2 - 1) : 1
      dot(ring(i), j <= 5 ? teal : dim)
      c.globalAlpha = 1
    }
    for (const [at, name] of [
      [step + smooth(Math.min(1, f * 2)), 'F'],
      [step + 4 + smooth(Math.max(0, f * 2 - 1)), 'R'],
    ] as const) {
      line(ring(at, 23), ring(at, 42), gold, 2)
      label(name, ...ring(at, 16), gold)
    }
  } else if (index === 2) {
    const n = Math.floor(t * 34)
    const path: number[] = []
    for (let j = 23; j >= 0 && path.length < n - 24; j = parent[j]) path.push(j)
    costs.forEach((v, i) => {
      const x = 23 + (i % 6) * 34,
        y = 9 + Math.floor(i / 6) * 32
      const dep = n < 24 && (i === n - 6 || (n % 6 > 0 && i === n - 1))
      box(x, y, 31, 29, path.includes(i) || dep ? gold : i === n ? teal : i < n ? blue : dim)
      label(i < n ? sums[i] : v, x + 15, y + 15, i > n ? ink : base)
    })
  } else if (index === 4) {
    const p = Math.min(swaps.length - 1, t * (swaps.length + 3)),
      { i, order, swap } = swaps[Math.floor(p)]
    order.forEach((h, j) => {
      const dx = j === i ? 1 : j === i + 1 ? -1 : 0
      const offset = swap ? dx * smooth(p % 1) : 0
      box(20 + (j + offset) * 31, 132 - h * 17, 24, h * 17, dx ? gold : i < 0 ? teal : blue)
    })
  } else if (index === 5) {
    const p = Math.min(4, t * 5)
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 52
      dot([x, 72], i <= p ? teal : blue, i)
      if (i === 4) break
      const col = p >= i + 1 ? teal : dim
      line([x + 13, 72], [x + 38, 72], col)
      for (const dir of [-1, 1]) line([x + 32, 72 + dir * 5], [x + 38, 72], col)
    }
    label('next', 20 + p * 52, 42, gold)
  } else if (index === 7) {
    const p = 10 * t
    for (let i = 0; i < 5; i++) {
      if (i <= p && p < 10 - i)
        box(41, 100 - i * 20 - Math.max(0, 1 - p + i, p - 9 + i) * 22, 52, 17, i === 4 ? gold : teal)
      if (i <= p && p < 6 + i) box(154, 100 - i * 20 + Math.max(0, p - 5) * 20, 52, 17, i === 4 ? gold : teal)
    }
    label('LIFO', 67, 134)
    label('FIFO', 180, 134)
  } else if (index === 8) {
    const n = Math.floor(t * (search.length + route.length + 5))
    for (let i = 0; i < 60; i++) {
      const x = 16 + (i % 10) * 22,
        y = 8 + Math.floor(i / 10) * 22
      box(
        x,
        y,
        19,
        19,
        walls.has(i)
          ? base
          : route.slice(0, Math.max(0, n - search.length)).includes(i)
            ? gold
            : search.slice(0, n).includes(i)
              ? teal
              : dim,
      )
      if (walls.has(i)) label('×', x + 10, y + 10, ink)
    }
  } else {
    const p = Math.min(4, t * 5),
      i = Math.floor(p)
    array.forEach((v, j) => label(v, 26 + j * 33, 72))
    c.strokeStyle = teal
    c.lineWidth = 2
    c.strokeRect(11 + (i + smooth(p % 1)) * 33, 51, 96, 42)
    label('Σ = ' + array.slice(i, i + 3).reduce((a, b) => a + b), 59 + i * 33, 114, gold)
  }
}
