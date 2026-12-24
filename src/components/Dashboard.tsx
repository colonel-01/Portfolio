import { useMemo, useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { profile } from '../profile'
import data from '../contributions.json'
import { calendarPainter } from '../effects/serpentine'
import './dashboard.css'

type SnapshotData = {
  solved: number
  rating: number
  fetched: string
  submissions: number
  topics: { name: string; count: number }[]
  history: { date: string; name: string; rating: number }[]
}
type LeetCode = SnapshotData & {
  difficulty: number[]
  accepted: number
  ranking: number
  globalRanking: number
}
type Codeforces = SnapshotData & {
  difficulty: Record<string, number>
  activity: Record<string, number>
  maxRank: string
  rank: string
  maxRating: number
}
const cache: { leetcode?: LeetCode; codeforces?: Codeforces } = data
const format = (n: number) => n.toLocaleString('en-US')
const date = (s: string) => new Date(s).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
const day = 86400000
function Submissions({ stats }: { stats: Codeforces }) {
  const { calendar, levels } = useMemo(() => {
    const end = Date.parse(stats.fetched)
    const start = new Date(end - 364 * day)
    start.setUTCDate(start.getUTCDate() - start.getUTCDay())
    const calendar = Array.from({ length: (end - Number(start)) / day + 1 }, (_, i) =>
      new Date(Number(start) + i * day).toISOString().slice(0, 10),
    )
    const levels = calendar
      .map((d) => {
        const n = stats.activity[d] ?? 0
        return n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4
      })
      .join('')
    return { calendar, levels }
  }, [stats])
  const canvas = useRef<HTMLCanvasElement>(null)
  const [index, select] = useState(() =>
    Math.max(0, calendar.indexOf(Object.keys(stats.activity).sort().at(-1)!)),
  )
  const count = stats.activity[calendar[index]] ?? 0
  const description = count + ' submission' + (count === 1 ? '' : 's')
  function inspect(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * Math.ceil(calendar.length / 7))
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 8 - 1)
    if (y >= 0 && y < 7 && calendar[x * 7 + y]) select(x * 7 + y)
  }
  useEffect(() => {
    const node = canvas.current!
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const draw = calendarPainter(node, levels, ['#101b29', '#243f6e', '#3066ab', '#459cf8', '#a1dbff'])
      if (!draw) return
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(1, 1)
      const begun = performance.now()
      const tick = (now: number) => {
        const p = Math.max(0, now - begun) / 1600
        draw(Math.min(1, p), Math.min(1, Math.max(0, (p - 1) * 8)))
        if (p < 1.125) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [levels])
  return (
    <div className="submission-calendar">
      <h4>Submission activity</h4>
      <p>
        {date(calendar[0])} to {date(stats.fetched)} · UTC
      </p>
      <div className="date-picker">
        <canvas ref={canvas} aria-hidden="true" onPointerMove={inspect} onPointerDown={inspect} />
        <span
          style={{
            left: (100 * (Math.floor(index / 7) + 0.5)) / Math.ceil(calendar.length / 7) + '%',
            top: (100 * (1 + (index % 7))) / 8 + '%',
          }}
        />
      </div>
      <label>
        <output>
          {date(calendar[index])} · {description}
        </output>
        <input
          type="range"
          aria-label="Explore submission dates"
          aria-valuetext={date(calendar[index]) + ': ' + description}
          min="0"
          max={calendar.length - 1}
          value={index}
          onChange={(e) => select(+e.target.value)}
        />
      </label>
    </div>
  )
}

export default function Dashboard({ platform }: { platform: 'leetcode' | 'codeforces' }) {
  const stats = cache[platform]
  const name = platform === 'leetcode' ? 'LeetCode' : 'Codeforces'
  const href = profile[platform]
  return (
    <div id={platform}>
      <article className="dashboard chapter-inner">
        <header>
          <div>
            {stats && <p className="eyebrow">Practice / Updated {date(stats.fetched)}</p>}
            <h3>{name}</h3>
          </div>
          <a className="text-link" href={href} target="_blank" rel="noopener noreferrer">
            View profile <ArrowUpRight />
          </a>
        </header>
        {stats?.history?.length && stats.difficulty && stats.submissions ? (
          <Snapshot stats={stats} />
        ) : (
          <p>Statistics unavailable. View the public profile for current results.</p>
        )}
      </article>
    </div>
  )
}

function Snapshot({ stats }: { stats: LeetCode | Codeforces }) {
  const cf = 'maxRating' in stats
  const primary = cf ? stats.rating : stats.solved
  const description = cf ? 'Current rating' : 'Problems solved'
  const difficulty = cf
    ? Object.entries(stats.difficulty)
    : stats.difficulty.map((count, i) => [['Easy', 'Medium', 'Hard'][i], count] as const)
  const topics = cf
    ? stats.topics.slice(0, 6)
    : stats.topics.filter((t) =>
        ['Array', 'String', 'Dynamic Programming', 'Hash Table', 'Tree', 'Graph Theory'].includes(t.name),
      )
  const contests = stats.history
  const ratings = contests.map((c) => c.rating)
  const min = Math.min(...ratings)
  const span = Math.max(1, Math.max(...ratings) - min)
  const points = ratings.map((value, i) => [
    12 + (476 * i) / Math.max(1, ratings.length - 1),
    146 - (126 * (value - min)) / span,
  ])
  const gradient = cf ? 'cf-wash' : 'lc-wash'
  const total = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = total.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const count = (now: number) => {
        const p = Math.min(1, Math.max(0, now - start) / 950)
        node.textContent = String(Math.round(primary * (1 - (1 - p) ** 3)))
        if (p < 1) frame = requestAnimationFrame(count)
      }
      frame = requestAnimationFrame(count)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [primary])
  return (
    <>
      <div className="solve-row reveal">
        <div>
          <strong aria-hidden="true" ref={total}>
            {primary}
          </strong>
          <p>
            <span className="sr-only">{primary} </span>
            {description}
          </p>
        </div>
        <div>
          <p className="difficulty-title">
            {cf ? 'Unique solves by problem rating' : 'Solved by difficulty'}
          </p>
          <div className="split-bar" aria-hidden="true">
            {difficulty.map(([label, n]) => (
              <span key={label} style={{ flex: n }} title={label + ': ' + n} />
            ))}
          </div>
          <dl>
            {difficulty.map(([label, n]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {cf ? (
        <p className="rank-line">
          <strong>{stats.solved} unique problems solved</strong> · {format(stats.submissions)} submissions ·{' '}
          {contests.length} rated contests
        </p>
      ) : (
        <p className="rank-line">
          {stats.accepted} accepted out of {format(stats.submissions)} submissions ·{' '}
          {((100 * stats.accepted) / stats.submissions).toFixed(1)}% acceptance · Profile rank #
          {format(stats.ranking)}
        </p>
      )}
      <div className="analytics">
        <div className="reveal">
          <h4>Problems by topic</h4>
          {topics.map(({ name, count }) => (
            <div key={name} className="topic" title={name + ': ' + count + ' solved'}>
              {name}
              <span>
                <i style={{ width: (100 * count) / topics[0].count + '%' }} />
              </span>
              {count}
            </div>
          ))}
          <p>A problem can cover multiple topics.</p>
        </div>
        <div className="reveal">
          <h4>Contest rating</h4>
          {cf ? (
            <dl>
              <div>
                <dt>Rank</dt>
                <dd>{stats.rank}</dd>
              </div>
              <div>
                <dt>Best rank</dt>
                <dd>{stats.maxRank}</dd>
              </div>
              <div>
                <dt>Peak rating</dt>
                <dd>{format(stats.maxRating)}</dd>
              </div>
            </dl>
          ) : (
            <dl>
              <div>
                <dt>Rating</dt>
                <dd>{format(stats.rating)}</dd>
              </div>
              <div>
                <dt>Contests</dt>
                <dd>{contests.length}</dd>
              </div>
              <div>
                <dt>Global rank</dt>
                <dd>#{format(stats.globalRanking)}</dd>
              </div>
            </dl>
          )}
          <svg viewBox="0 0 500 165" role="img" aria-label="Rating after each attended contest">
            <defs>
              <linearGradient id={gradient} x2="0" y2="1">
                <stop stopColor="var(--chart)" stopOpacity=".25" />
                <stop offset="1" stopColor="var(--chart)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={'M12 165 L' + points.join(' ') + ' L488 165Z'} fill={'url(#' + gradient + ')'} />
            <polyline
              points={points.join(' ')}
              pathLength="1"
              stroke="var(--chart)"
              strokeWidth="3"
              fill="none"
            />
            {points.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill="var(--amber)">
                <title>
                  {contests[i].name}: {ratings[i]}
                </title>
              </circle>
            ))}
          </svg>
          <details>
            <summary>Rating history</summary>
            {contests.map((c) => (
              <p key={c.date}>
                {date(c.date)} · {c.name} · {c.rating}
              </p>
            ))}
          </details>
        </div>
      </div>
      {cf && stats.activity && <Submissions stats={stats} />}
    </>
  )
}
