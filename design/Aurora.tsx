import { memo, useId } from 'react'

// Interpolated Bézier strands bunch into luminous creases and open into gauze.
// The whole ribbon travels with its scene; the paths never change on scroll.
export const Aurora = memo(function Aurora() {
  const id = useId()
  return (
    <svg viewBox="0 0 1200 520" preserveAspectRatio="none" className="aurora" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2=".2">
          <stop stopColor="var(--bloom)" stopOpacity="0" />
          <stop offset=".32" stopColor="var(--veil)" />
          <stop offset=".49" stopColor="#f4f5ff" />
          <stop offset=".62" stopColor="var(--bloom)" />
          <stop offset=".91" stopColor="var(--veil)" />
          <stop offset="1" stopColor="var(--bloom)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={'url(#' + id + ')'}>
        {Array.from({ length: 76 }, (_, i) => {
          const t = i / 75
          const arch = Math.sin(t * Math.PI)
          return <path key={i} opacity={i % 19 === 0 ? .54 : .055 + .14 * arch} strokeWidth={i % 19 ? 1.3 : .7}
            d={`M-20 ${380 - 140*t} C240 ${500 - 390*t} 325 ${25 + 560*t} 600 ${232 + 63*arch}
              S940 ${-65 + 400*t} 1220 ${135 + 178*t}`} />
        })}
      </g>
    </svg>
  )
})
