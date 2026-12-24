import { memo, useLayoutEffect, useRef } from 'react'
import { gsap } from '../effects/scroll'

const rows = [
  'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
  '~ 1 2 3 4 5 6 7 8 9 0 - = ⌫',
  'tab Q W E R T Y U I O P [ ] |',
  'caps A S D F G H J K L ; ’ enter',
  'shift Z X C V B N M , . / shift',
  'fn ctrl alt cmd space cmd alt ← ↑ ↓ →',
]
const weights: Record<string, number> = { tab: 1.45, caps: 1.8, enter: 1.9, shift: 2.25, space: 5.6 }
const callouts = [
  ['R', 'React', 'var(--ice)', 190],
  ['P', 'Python', 'var(--amber)', 190],
  ['S', 'SQL', 'var(--violet)', 325],
  ['J', 'JavaScript', 'var(--ice)', 325],
  ['C', 'C++', 'var(--teal)', 488],
  ['M', 'MongoDB', 'var(--violet)', 488],
] as const

// Widen each successive row toward the viewer. The callout origins are
// calculated from the same projected key centres as the caps themselves.
const keys = rows.flatMap((row, r) => {
  const symbols = row.split(' ')
  const span = 502 + r * 25
  const unit = span / symbols.reduce((n, key) => n + (weights[key] ?? 1), 0)
  let edge = 600 - span / 2
  return symbols.map((key) => {
    const width = unit * (weights[key] ?? 1)
    const x = edge + width / 2
    edge += width
    return {
      key,
      x,
      y: [354, 371, 391, 413, 437, 463][r],
      width: width - 4,
      height: [11, 15, 17, 18, 20, 22][r],
    }
  })
})

function Display() {
  return (
    <g className="lid">
      <rect
        x="307"
        y="15"
        width="586"
        height="324"
        rx="19"
        fill="#090b16"
        stroke="url(#alloy)"
        strokeWidth="4"
      />
      <rect x="315" y="22" width="570" height="310" rx="13" fill="#040711" stroke="#24273c" />
      <circle cx="600" cy="26" r="2.2" fill="#4d536a" />
      <circle cx="600" cy="25.5" r=".9" fill="#131735" />
      <g className="screen-on" clipPath="url(#display)">
        <rect x="323" y="32" width="554" height="286" fill="url(#wallpaper)" />
        {Array.from({ length: 88 }, (_, i) => {
          const f = i / 87
          return (
            <path
              key={i}
              d={`M305 ${140 + 183 * f} C510 ${510 - 450 * f} 487 ${-202 + 588 * f} 653 ${110 + 100 * f} S840 ${360 - 400 * f} 910 ${130 + 195 * f}`}
              fill="none"
              stroke="url(#silk)"
              strokeWidth={i % 11 ? 1.65 : 0.7}
              opacity={i % 11 ? 0.34 : 0.95}
            />
          )
        })}
        <path d="M320 32H735L436 320H320Z" fill="url(#reflection)" />
      </g>
      <rect x="340" y="327" width="520" height="7" rx="3" fill="#01040c" />
    </g>
  )
}

function Deck() {
  return (
    <g className="deck">
      <path d="M192 554H1008V562Q1006 574 979 576H221Q194 574 192 562Z" fill="url(#alloy)" />
      <path
        d="M310 333H890L1007 550Q1013 560 993 560H207Q187 560 193 550Z"
        fill="url(#metal)"
        stroke="url(#alloy)"
        strokeWidth="2"
      />
      <path d="M538 560H662Q660 567 650 567H550Q540 567 538 560Z" fill="#1c2230" />
      <path d="M345 344H855L933 479H267Z" fill="#080b16" stroke="#a8b2cc" strokeOpacity=".4" />
      <path d="M489 486H711L728 551H472Z" fill="#090f212e" stroke="#14192b" strokeWidth="1.4" />
      <path d="M472 552H728" stroke="#c1cae980" />
      <path d="M316 348H331L254 478H235Z M869 348H884L965 478H946Z" fill="url(#speaker)" />
      {keys.map(({ key, x, y, width, height }, i) => (
        <g key={i} transform={`translate(${x} ${y}) skewX(${(x - 600) * 0.094})`}>
          <rect
            x={-width / 2}
            y={-height / 2 + 2}
            width={width}
            height={height}
            rx="3"
            fill="#01020a"
            stroke="#040610"
          />
          <rect
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            rx="3"
            fill="url(#cap)"
            stroke="#58607c"
            strokeWidth=".75"
          />
          <text fill="#d8ddf1" fontSize={key.length > 1 ? 7 : 10} textAnchor="middle" y="3">
            {key === 'space' ? '' : key}
          </text>
        </g>
      ))}
    </g>
  )
}

function Connections() {
  return callouts.map(([letter, name, color, endY], i) => {
    const { x, y, width, height } = keys.find((k) => k.key === letter)!
    // On narrow layouts fan the labels out above and below the deck.
    const [mx, my] = [
      [600, -65],
      [980, -65],
      [220, -65],
      [980, 655],
      [220, 655],
      [600, 655],
    ][i]
    const side = i % 2 ? 1 : -1
    const end = 600 + side * 411
    const bend = 600 + side * (295 + Math.floor(i / 2) * 34)
    return (
      <g key={letter} className="connection" color={color}>
        <g
          className="lit-key"
          data-letter={letter}
          transform={`translate(${x} ${y}) skewX(${(x - 600) * 0.094})`}
        >
          <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="3" fill="currentColor" />
          <text textAnchor="middle" y="4" fontSize="13" fontWeight="800" fill="#080d25">
            {letter}
          </text>
        </g>
        <path
          className="wire wide"
          pathLength="1"
          d={`M${x + (side * width) / 2} ${y} H${bend - side * 38} C${bend + side * 35} ${y} ${end - side * 82} ${endY} ${end} ${endY}`}
          stroke="currentColor"
          fill="none"
          strokeWidth="1.65"
        />
        <g className="tag wide">
          <circle cx={end} cy={endY} r="3.7" fill="currentColor" />
          <text
            x={end + side * 15}
            y={endY + 8}
            textAnchor={side < 0 ? 'end' : 'start'}
            fontSize="26"
            fontWeight="620"
            fill="var(--text)"
          >
            {name}
          </text>
        </g>
        <path
          className="wire narrow"
          pathLength="1"
          d={`M${x} ${y} C${x} ${y + (my - y) * 0.28} ${mx} ${y + (my - y) * 0.55} ${mx} ${my}`}
          stroke="currentColor"
          fill="none"
          strokeWidth="3"
        />
        <g className="tag narrow">
          <circle cx={mx} cy={my} r="6" fill="currentColor" />
          <text
            x={mx}
            y={my + (my < 0 ? -24 : 65)}
            textAnchor="middle"
            fill="var(--text)"
            fontWeight="600"
            fontSize="48"
          >
            {name}
          </text>
        </g>
      </g>
    )
  })
}

export const Laptop = memo(function Laptop() {
  const stage = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = stage.current!
    const find = gsap.utils.selector(node)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference) and (min-height:321px)', () => {
      const track = node.closest('.machine-track')!
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      // Only the lid rotates. Its lower edge and the rear of the deck share
      // y=333 and the same perspective origin, even at narrow widths.
      tl.from(find('.hinge'), { rotationX: -120, duration: 0.34, ease: 'power1.inOut' }, 0.035)
        .from(node, { yPercent: -22, rotationX: 8, scale: 0.86, duration: 0.39 }, 0)
        .from(find('.screen-on,.radiance'), { opacity: 0, duration: 0.18 }, 0.25)
        .to(track.querySelector('.machine-caption'), { opacity: 0, y: -24, duration: 0.19 }, 0.12)
        .to(node, { scale: 1.055, yPercent: -4, duration: 0.26 }, 0.39)
      find('.connection').forEach((group, i) => {
        const t = 0.39 + i * 0.035
        tl.from(group.querySelector('.lit-key'), { opacity: 0, duration: 0.04 }, t)
          .from(group.querySelectorAll('.wire'), { strokeDashoffset: 1, duration: 0.085 }, t + 0.015)
          .from(group.querySelectorAll('.tag'), { x: i % 2 ? -20 : 20, opacity: 0, duration: 0.06 }, t + 0.08)
      })
      // The display centre is 130 SVG units above the middle of the scene.
      tl.to(find('.connection'), { opacity: 0, duration: 0.065 }, 0.735)
        .to(
          node,
          {
            yPercent: (130 / 610) * 100,
            scale: () =>
              Math.max((2.4 * innerWidth) / node.clientWidth, (2.5 * innerHeight) / node.clientHeight),
            duration: 0.21,
            ease: 'power2.in',
          },
          0.755,
        )
        .to(track.querySelector('.machine-theatre'), { opacity: 0, duration: 0.075 }, 0.925)
        .fromTo(track.nextElementSibling, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.065 }, 0.935)
      const pieces = track.nextElementSibling!.querySelectorAll('.skill-flight')
      // Entrance touches transform; the drag controller owns translate.
      tl.from(
        pieces,
        {
          x: (_: number, el: HTMLElement) =>
            (node.clientWidth / 2 - el.offsetWidth / 2 - parseFloat(el.parentElement!.style.translate)) *
            0.27,
          y: (_: number, el: HTMLElement) =>
            -Math.min(160, parseFloat(el.parentElement!.style.translate.split(' ')[1]) * 0.28 + 32),
          rotation: (i: number) => (i % 2 ? 5 : -5),
          scale: 0.68,
          opacity: 0,
          ease: 'power2.out',
          duration: 0.065,
          stagger: { amount: 0.065 },
        },
        0.947,
      )
    })
    return () => media.revert()
  }, [])
  return (
    <div ref={stage} className="laptop-stage" aria-hidden="true">
      <div className="radiance" />
      <svg className="machine" viewBox="0 0 1200 610">
        <defs>
          <clipPath id="display">
            <rect x="323" y="32" width="554" height="286" rx="5" />
          </clipPath>
          <linearGradient id="alloy">
            {['#838798', '#e9f0ff', '#45495d', '#808499', '#292d41', '#838798', '#dbe3fc', '#525569'].map(
              (c, i) => (
                <stop key={i} offset={i / 7} stopColor={c} />
              ),
            )}
          </linearGradient>
          <linearGradient id="metal" x2=".92" y2=".32">
            <stop stopColor="#858ba6" />
            <stop offset=".28" stopColor="#494f69" />
            <stop offset=".74" stopColor="#30354a" />
            <stop offset="1" stopColor="#69748a" />
          </linearGradient>
          <linearGradient id="cap" x2="0" y2="1">
            <stop stopColor="#292f45" />
            <stop offset="1" stopColor="#111422" />
          </linearGradient>
          <linearGradient id="reflection" x2="1" y2="1">
            <stop stopColor="#ffffff" stopOpacity=".14" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="wallpaper" cx=".61" cy=".54" r=".69">
            <stop stopColor="#1760a8" />
            <stop offset=".52" stopColor="#0e3151" />
            <stop offset="1" stopColor="#03081b" />
          </radialGradient>
          <linearGradient id="silk">
            <stop stopColor="#4573ff" />
            <stop offset=".22" stopColor="#32dccb" />
            <stop offset=".45" stopColor="#b7e9ff" />
            <stop offset=".68" stopColor="#578feb" />
            <stop offset="1" stopColor="#a99bff" />
          </linearGradient>
          <pattern id="speaker" patternUnits="userSpaceOnUse" width="3" height="3">
            <circle cx="1" cy="1" r=".95" fill="#131725" />
          </pattern>
        </defs>
        <Deck />
      </svg>
      <div className="hinge">
        <svg className="panel-face" viewBox="0 0 1200 610">
          <Display />
        </svg>
        <svg className="panel-back" viewBox="0 0 1200 610">
          <defs>
            <linearGradient id="brushed" x1=".04" x2=".97" y2=".27">
              {['#22354d', '#506887', '#99afc6', '#47627e', '#2b415e', '#19283d', '#566b86'].map(
                (color, i) => (
                  <stop key={i} offset={i / 6} stopColor={color} />
                ),
              )}
            </linearGradient>
          </defs>
          <rect
            x="306"
            y="9"
            width="588"
            height="328"
            rx="16"
            fill="#121d2d"
            stroke="url(#alloy)"
            strokeWidth="3"
          />
          <rect
            x="306"
            y="14"
            width="588"
            height="324"
            rx="15"
            fill="url(#brushed)"
            stroke="url(#alloy)"
            strokeWidth="2"
          />
          <path d="M325 16H875" stroke="#defaff" strokeOpacity=".64" />
          <path d="M353 331H847" stroke="#0a1420" strokeWidth="5" />
        </svg>
      </div>
      <svg className="connections" viewBox="0 0 1200 610">
        <Connections />
      </svg>
    </div>
  )
})
