// Authoring source for the glass and graphite WebPs. Execute in a browser
// context via the offline asset helper, never in the React application.
export async function renderTextures(data: string) {
  // Sample a twisted tube in polar coordinates. Dense folds catch more light;
  // only the finished image is transformed while scrolling.
  function paint(canvas: HTMLCanvasElement, twist: number) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = canvas.width
    ctx.setTransform(size / 500, 0, 0, size / 500, size / 2, size / 2)
    ctx.clearRect(-250, -250, 500, 500)
    const spectrum = ctx.createConicGradient(-1.1, 0, 0)
    const colors = twist === 3
      ? ['#ff97f1','#f05bcb','#7410b4','#ffcfef','#a573ff','#551fea',
         '#b7e9ff','#8855ff','#da34c2','#ffc8f6','#9862ff','#ff97f1']
      : ['#48e7ff','#008aec','#ff896d','#ff7c2c','#ffbe70','#367bbe',
         '#32dccb','#48e7ff','#0765ea','#b7e9ff','#168dff','#48e7ff']
    colors.forEach((color, i) => spectrum.addColorStop(i / (colors.length - 1), color))
    ctx.strokeStyle = spectrum
    ctx.globalCompositeOperation = 'lighter'
    const tau = Math.PI * 2
    const strands = size < 600 ? 320 : 640
    for (let i = 0; i < strands; i++) {
      const v = tau * i / strands
      const glint = Math.cos(5*v + 2*Math.sin(3*v)) ** 14
      ctx.globalAlpha = .024 + glint * .145 + (i % 23 === 0 ? .21 : 0)
      ctx.lineWidth = (i % 23 === 0 ? .52 : 1.3) * 640 / strands
      ctx.beginPath()
      for (let j = 0; j <= 260; j++) {
        const u = tau * j / 260
        const a = u + .24*Math.sin(v + 2*u)
        const r = 136 + 31*Math.sin(twist*u + .7) + 47*Math.cos(v)
          + 24*Math.sin(3*u + v) + 12*Math.cos(2*v - u)
        ctx.lineTo(r*Math.cos(a), r*Math.sin(a)*.91 + 32*Math.sin(2*u + v))
      }
      ctx.closePath()
      ctx.stroke()
    }
  }

  // Derive the graphite texture from the portrait itself, so the sketch and
  // photograph always register, including the fine edges of hair and clothing.
  function makeGraphite(image: HTMLImageElement, width: number, height: number) {
    const sheet = document.createElement('canvas')
    sheet.width = width
    sheet.height = height
    const ctx = sheet.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.drawImage(image, 0, 0, width, height)
    const pixels = ctx.getImageData(0, 0, width, height)
    const data = pixels.data
    const tone = new Float32Array(width * height)
    for (let i = 0; i < tone.length; i++) {
      const k = i * 4
      const luma = (data[k] + 2 * data[k + 1] + data[k + 2]) / 4
      tone[i] = data[k + 3] ? Math.sqrt(luma / 255) : 1
    }

    for (let y = 1; y < height - 1; y++) {
      const drift = 2 * Math.sin(y / 35)
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x
        const k = 4 * i
        if (!data[k + 3]) continue
        const edge = Math.abs(tone[i - 1] - tone[i + 1]) +
          Math.abs(tone[i - width] - tone[i + width])
        const grain = Math.random() - 0.5
        const warp = drift + 1.7 * Math.sin((x + y) / 23) + grain * 1.4
        const stroke = (x + y * 1.18 + warp) % 6 < 1.45
        const cross = (x - y * 0.63 + width + warp) % 8 < 1 && tone[i] < 0.38
        const shade = 81 + 185 * tone[i] + grain * 52 - edge * 290
          - (stroke ? 86 : 0) - (cross ? 54 : 0)
        data[k] = shade * 0.91
        data[k + 1] = shade
        data[k + 2] = shade * 1.07
        data[k + 3] *= 0.86
      }
    }
    ctx.putImageData(pixels, 0, 0)
    return sheet
  }

  const photo = new Image()
  photo.src = 'data:image/webp;base64,' + data
  await photo.decode()
  const shapes = [3, 5].map(twist => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 900
    paint(canvas, twist)
    return canvas
  })
  return [makeGraphite(photo, 820, 820)!, ...shapes].map(c => c.toDataURL().split(',')[1])
}
