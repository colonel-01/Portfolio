// Concept illustrations, not screenshots or sample candidate/traffic data.
function Matching() {
  return (
    <>
      <defs>
        <linearGradient id="match-ink">
          <stop stopColor="#ffbe70" /><stop offset="1" stopColor="#ff896d" />
        </linearGradient>
        <linearGradient id="paper" x2="1" y2="1">
          <stop stopColor="#8c496d" /><stop offset="1" stopColor="#290f2f" />
        </linearGradient>
      </defs>
      {Array.from({ length: 19 }, (_, i) =>
        <path key={i} d={'M0 ' + (130 + i * 8) + ' Q125 ' + (310 - i * 12) + ' 300 210 T600 ' + (74 + i * 12)}
          fill="none" opacity=".13" stroke="url(#match-ink)" />)}
      {[82, 360].map((x, i) => (
        <g transform={'translate(' + x + ' 89)'} key={x} stroke={i ? '#ffad9a' : '#ffda91'}>
          <rect x="-9" y="10" width="158" height="222" rx="14" fill="#0c162a" opacity=".35" />
          <rect width="158" height="222" rx="14" fill="url(#paper)" strokeOpacity=".72" />
          {i ? <path d="M24 33h102M24 45h64" strokeWidth="5" /> :
            <><circle cx="37" cy="39" r="16" fill="#77deec" /><path d="M64 34h60M64 46h38" strokeWidth="4" /></>}
          {[92, 68, 88, 104, 78, 56, 102, 74].map((w, j) =>
            <path key={j} d={'M24 ' + (77 + j * 16) + 'h' + w} strokeWidth="4" strokeLinecap="round"
              opacity={j % 3 === 0 ? 0.95 : 0.32} />)}
        </g>
      ))}
      {[0, 1, 2].map(i => (
        <g key={i}>
          <path d={`M240 ${166 + 48 * i} C300 ${166 + 48 * i} 300 ${262 - 48 * i} 360 ${262 - 48 * i}`}
            stroke="url(#match-ink)" fill="none" strokeWidth="2" />
          <circle cx="240" cy={166 + 48 * i} r="4" fill="#8de3ee" />
          <circle cx="360" cy={166 + 48 * i} r="4" fill="#ccbbff" />
        </g>
      ))}
      <circle cx="300" cy="214" r="24" fill="#142238" stroke="#bbd6ff" />
      <path d="m290 214 7 7 14-15" fill="none" stroke="#bcf9ff" strokeWidth="3" strokeLinecap="round" />
    </>
  )
}

function Flows() {
  return (
    <>
      {Array.from({ length: 33 }, (_, i) => {
        const y = 70 + i * 8
        const lane = i % 3
        const end = 76 + lane * 117 + Math.floor(i / 3) * 4
        const color = ['#ffbe70', '#ffe1af', '#ff896d'][lane]
        return (
          <g key={i} stroke={color} fill="none">
            <path d={`M-5 ${y} C170 ${y} 177 214 292 214 S430 ${end} 610 ${end}`}
              opacity=".5" strokeWidth="1.3" />
            <path d={`M${(i * 37) % 80} ${y}h${10 + i % 5 * 5}`} strokeWidth="3" />
            <path d={`M${520 + (i * 17) % 52} ${end}h18`} strokeWidth="2" />
          </g>
        )
      })}
      {[0, 1, 2].map(i =>
        <g key={i} transform={`translate(${238 + i * 44} 214) skewY(-26)`}>
          <rect y="-94" width="54" height="188" rx="10" fill="#142f49" fillOpacity=".85" stroke="#8dd7ef" />
          {Array.from({ length: 9 }, (_, j) =>
            <path key={j} d={`M10 ${j * 18 - 72}h34`} stroke={j === 4 ? '#e1ffff' : '#6298bc'} strokeWidth="3" />)}
        </g>)}
    </>
  )
}

export function ProjectArt({ project }: { project: 'talent' | 'traffic' }) {
  return (
    <div className="project-art" aria-hidden="true">
      <svg viewBox="0 0 600 400">
        {project === 'talent' ? <Matching /> : <Flows />}
      </svg>
    </div>
  )
}
