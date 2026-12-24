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
  ['R', 'React', 'var(--ice)', 190], ['P', 'Python', 'var(--amber)', 190],
  ['S', 'SQL', 'var(--violet)', 325], ['J', 'JavaScript', 'var(--ice)', 325],
  ['C', 'C++', 'var(--teal)', 488], ['M', 'MongoDB', 'var(--violet)', 488],
] as const

// Widen each successive row toward the viewer. The callout origins are
// calculated from the same projected key centres as the caps themselves.
const keys = rows.flatMap((row, r) => {
  const symbols = row.split(' ')
  const span = 502 + r * 25
  const unit = span / symbols.reduce((n, key) => n + (weights[key] ?? 1), 0)
  let edge = 600 - span / 2
  return symbols.map(key => {
    const width = unit * (weights[key] ?? 1)
    const x = edge + width / 2
    edge += width
    return { key, x, y: [354,371,391,413,437,463][r], width: width - 4, height: [11,15,17,18,20,22][r] }
  })
})

function Display() {
  return (
    <g className="lid">
      <rect x="307" y="15" width="586" height="324" rx="19" fill="#090b16" stroke="url(#alloy)" strokeWidth="4" />
      <rect x="315" y="22" width="570" height="310" rx="13" fill="#040711" stroke="#24273c" />
      <circle cx="600" cy="26" r="2.2" fill="#4d536a" />
      <circle cx="600" cy="25.5" r=".9" fill="#131735" />
      <g clipPath="url(#display)">
        <rect x="323" y="32" width="554" height="286" fill="url(#wallpaper)" />
        {Array.from({length: 88}, (_, i) => {
          const f = i / 87
          return <path key={i} d={`M305 ${140 + 183*f} C510 ${510 - 450*f} 487 ${-202 + 588*f} 653 ${110 + 100*f} S840 ${360 - 400*f} 910 ${130 + 195*f}`}
            fill="none" stroke="url(#silk)" strokeWidth={i % 11 ? 1.65 : .7} opacity={i % 11 ? .34 : .95} />
        })}
        <path d="M320 32H735L436 320H320Z" fill="url(#reflection)" />
      </g>
      <rect x="340" y="327" width="520" height="7" rx="3" fill="#01040c" />
    </g>
  )
}

function Deck() {
  return (
    <g>
      <path d="M192 554H1008V562Q1006 574 979 576H221Q194 574 192 562Z" fill="url(#alloy)" />
      <path d="M310 333H890L1007 550Q1013 560 993 560H207Q187 560 193 550Z" fill="url(#metal)" stroke="url(#alloy)" strokeWidth="2" />
      <path d="M538 560H662Q660 567 650 567H550Q540 567 538 560Z" fill="#1c2230" />
      <path d="M345 344H855L933 479H267Z" fill="#080b16" stroke="#a8b2cc" strokeOpacity=".4" />
      <path d="M489 486H711L728 551H472Z" fill="#090f212e" stroke="#14192b" strokeWidth="1.4" />
      <path d="M472 552H728" stroke="#c1cae980" />
      <path d="M316 348H331L254 478H235Z M869 348H884L965 478H946Z" fill="url(#speaker)" />
      {keys.map(({key,x,y,width,height}, i) => (
        <g key={i} transform={`translate(${x} ${y}) skewX(${(x-600)*.094})`}>
          <rect x={-width/2} y={-height/2+2} width={width} height={height} rx="3" fill="#01020a" stroke="#040610" />
          <rect x={-width/2} y={-height/2} width={width} height={height} rx="3" fill="url(#cap)" stroke="#58607c" strokeWidth=".75" />
          <text fill="#d8ddf1" fontSize={key.length>1 ? 7 : 10} textAnchor="middle" y="3">{key === 'space' ? '' : key}</text>
        </g>
      ))}
    </g>
  )
}

function Connections() {
  return callouts.map(([letter, name, color, endY], i) => {
    const {x,y,width,height} = keys.find(k => k.key === letter)!
    const side = i % 2 ? 1 : -1
    const end = 600 + side*411
    const bend = 600 + side*(295 + Math.floor(i/2)*34)
    return (
      <g key={letter} className="connection" color={color}>
        <g className="lit-key" data-letter={letter} transform={`translate(${x} ${y}) skewX(${(x-600)*.094})`}>
          <rect x={-width/2} y={-height/2} width={width} height={height} rx="3" fill="currentColor" />
          <text textAnchor="middle" y="4" fontSize="13" fontWeight="800" fill="#080d25">{letter}</text>
        </g>
        <path className="wire" pathLength="1" d={`M${x+side*width/2} ${y} H${bend-side*38} C${bend+side*35} ${y} ${end-side*82} ${endY} ${end} ${endY}`}
          stroke="currentColor" fill="none" strokeWidth="1.65" />
        <g className="tag">
          <circle cx={end} cy={endY} r="3.7" fill="currentColor" />
          <text x={end+side*15} y={endY+8} textAnchor={side<0?'end':'start'} fontSize="26" fontWeight="620" fill="var(--text)">{name}</text>
        </g>
      </g>
    )
  })
}

export const Laptop = memo(function Laptop() {
  const stage = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (document.documentElement.classList.contains('economy')) return
    const media = gsap.matchMedia()
    media.add('(min-width: 801px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const node = stage.current!
      const find = gsap.utils.selector(node)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: node.closest('section'), start: 'top 88%', end: 'top 3%', scrub: true },
      })
      tl.from(find('.machine'), { scale: .76, rotationX: -14, rotationY: -13, yPercent: 8, opacity: 0, duration: .85 }, 0)
        .from(find('.lid'), { scaleY: 1.18, transformOrigin: '50% 100%', duration: .55 }, .26)
      find('.connection').forEach((group, i) => {
        const t = .39 + i * .069
        tl.from(group.querySelector('.lit-key'), { opacity: 0, duration: .06 }, t)
          .from(group.querySelector('.wire'), { strokeDashoffset: 1, duration: .155 }, t+.035)
          .from(group.querySelector('.tag'), { x: i % 2 ? -20 : 20, opacity: 0, duration: .105 }, t+.16)
      })
    })
    return () => media.revert()
  }, [])
  return (
    <div ref={stage} className="laptop-stage" aria-hidden="true">
      <svg className="machine" viewBox="0 0 1200 610">
        <defs>
          <clipPath id="display"><rect x="323" y="32" width="554" height="286" rx="5" /></clipPath>
          <linearGradient id="alloy">
            {['#838798','#e9f0ff','#45495d','#808499','#292d41','#838798','#dbe3fc','#525569'].map((c,i)=>
              <stop key={i} offset={i/7} stopColor={c} />)}
          </linearGradient>
          <linearGradient id="metal" x2=".92" y2=".32">
            <stop stopColor="#858ba6"/><stop offset=".28" stopColor="#494f69"/><stop offset=".74" stopColor="#30354a"/><stop offset="1" stopColor="#69748a"/>
          </linearGradient>
          <linearGradient id="cap" x2="0" y2="1"><stop stopColor="#292f45"/><stop offset="1" stopColor="#111422"/></linearGradient>
          <linearGradient id="reflection" x2="1" y2="1"><stop stopColor="#ffffff" stopOpacity=".14"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
          <radialGradient id="wallpaper" cx=".61" cy=".54" r=".69">
            <stop stopColor="#5736be"/><stop offset=".52" stopColor="#15124c"/><stop offset="1" stopColor="#03081b"/>
          </radialGradient>
          <linearGradient id="silk"><stop stopColor="#4573ff"/><stop offset=".22" stopColor="#32dccb"/><stop offset=".45" stopColor="#b7e9ff"/><stop offset=".68" stopColor="#8855ff"/><stop offset="1" stopColor="#ef89ff"/></linearGradient>
          <pattern id="speaker" patternUnits="userSpaceOnUse" width="3" height="3"><circle cx="1" cy="1" r=".95" fill="#131725"/></pattern>
        </defs>
        <Display />
        <Deck />
        <Connections />
      </svg>
    </div>
  )
})
