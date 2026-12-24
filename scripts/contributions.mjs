import { readFile, writeFile } from 'node:fs/promises'

const cache = new URL('../src/contributions.json', import.meta.url)
const existing = await readFile(cache, 'utf8')
  .then(JSON.parse)
  .catch(() => null)
const today = new Date().toISOString().slice(0, 10)
async function contests() {
  const handle = '__Farooq__'
  const response = await fetch('https://leetcode.com/graphql/', {
    signal: AbortSignal.timeout(12000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com/u/' + handle + '/' },
    body: JSON.stringify({
      query: `query Activity($handle: String!) {
        userContestRankingHistory(username: $handle) { attended rating contest { title startTime } }
        userContestRanking(username: $handle) { rating globalRanking attendedContestsCount }
        matchedUser(username: $handle) {
          profile { ranking }
          submitStatsGlobal {
            acSubmissionNum { difficulty count submissions }
            totalSubmissionNum { difficulty submissions }
          }
          tagProblemCounts {
            advanced { tagName problemsSolved }
            intermediate { tagName problemsSolved }
            fundamental { tagName problemsSolved }
          }
        }
      }`,
      variables: { handle },
    }),
  })
  if (!response.ok) throw new Error('LeetCode returned ' + response.status)
  const { data } = await response.json()
  const { submitStatsGlobal: stats, profile, tagProblemCounts } = data.matchedUser
  const byDifficulty = (name) => stats.acSubmissionNum.find((row) => row.difficulty === name)
  const { count: solved, submissions: accepted } = byDifficulty('All')
  const submissions = stats.totalSubmissionNum.find((row) => row.difficulty === 'All').submissions
  const difficulty = ['Easy', 'Medium', 'Hard'].map((name) => byDifficulty(name).count)
  const topics = Object.values(tagProblemCounts)
    .flat()
    .map(({ tagName, problemsSolved }) => ({ name: tagName, count: problemsSolved }))
    .sort((a, b) => b.count - a.count)
  const { rating, globalRanking, attendedContestsCount } = data.userContestRanking
  const history = data.userContestRankingHistory
    .filter((item) => item.attended)
    .map(({ contest, rating }) => ({
      date: new Date(contest.startTime * 1000).toISOString().slice(0, 10),
      name: contest.title,
      rating: Math.round(rating),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const counts = [
    solved,
    accepted,
    submissions,
    profile.ranking,
    globalRanking,
    ...difficulty,
    ...topics.map((t) => t.count),
    ...history.map((h) => h.rating),
  ]
  if (
    counts.some((n) => !Number.isInteger(n) || n < 0) ||
    !Number.isFinite(rating) ||
    !topics.length ||
    !history.length ||
    history.length !== attendedContestsCount ||
    accepted > submissions ||
    solved !== difficulty.reduce((a, b) => a + b, 0)
  ) {
    throw new Error('Incomplete LeetCode response')
  }
  return {
    handle,
    solved,
    difficulty,
    accepted,
    submissions,
    ranking: profile.ranking,
    topics,
    rating: Math.round(rating),
    globalRanking,
    history,

    fetched: today,
  }
}

// Keep public aggregates only. Paginate by submission offset, not solved count.
// The interval is shared across all Codeforces calls, including page requests.
async function codeforces() {
  const handle = 'colonel_'
  let previous = 0
  async function api(method, params) {
    const delay = previous + 2200 - Date.now()
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay))
    previous = Date.now()
    const response = await fetch('https://codeforces.com/api/' + method + '?' + new URLSearchParams(params), {
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw new Error(method + ' returned ' + response.status)
    const body = await response.json()
    if (body.status !== 'OK' || !Array.isArray(body.result)) throw new Error(method + ' unavailable')
    return body.result
  }
  const [user] = await api('user.info', { handles: handle })
  const ratings = await api('user.rating', { handle })
  const history = ratings.map((c) => ({
    date: iso(c.ratingUpdateTimeSeconds),
    name: c.contestName,
    rating: c.newRating,
  }))
  if (
    user.handle !== handle ||
    !Number.isInteger(user.maxRating) ||
    !user.rank ||
    !user.maxRank ||
    !history.length ||
    history.at(-1).rating !== user.rating ||
    history.some((c) => !Number.isInteger(c.rating) || !c.name)
  )
    throw new Error('Incomplete Codeforces ratings')

  const accepted = new Map(),
    seen = new Set(),
    activity = {}
  const count = 500
  for (let from = 1; ; from += count) {
    const page = await api('user.status', { handle, from, count })
    const before = seen.size
    for (const entry of page) {
      if (!Number.isInteger(entry.id)) throw new Error('Missing submission ID')
      if (seen.has(entry.id)) continue
      seen.add(entry.id)
      const date = iso(entry.creationTimeSeconds)
      activity[date] = (activity[date] ?? 0) + 1
      if (entry.verdict !== 'OK') continue
      const problem = entry.problem
      const contest = problem.contestId ?? entry.contestId ?? problem.problemsetName
      if (!contest || !problem.index) throw new Error('Missing problem identity')
      accepted.set(contest + ':' + problem.index, problem)
    }
    if (page.length < count) break
    if (seen.size === before) throw new Error('Repeated submissions page')
  }
  if (!accepted.size || seen.size < (existing?.codeforces?.submissions ?? 0))
    throw new Error('Incomplete Codeforces submissions')
  const tags = new Map(),
    difficulty = {}
  for (const problem of accepted.values()) {
    const bucket = problem.rating ?? 'Unrated'
    difficulty[bucket] = (difficulty[bucket] ?? 0) + 1
    for (const tag of new Set(problem.tags)) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  }
  return {
    handle,
    rating: user.rating,
    rank: user.rank,
    maxRating: user.maxRating,
    maxRank: user.maxRank,
    history,
    solved: accepted.size,
    submissions: seen.size,
    difficulty,
    topics: Array.from(tags, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    activity,
    fetched: today,
  }
}
function iso(seconds) {
  return new Date(seconds * 1000).toISOString().slice(0, 10)
}

const force = process.argv.includes('--force')
async function update(source, fetchStats) {
  const last = existing?.[source]
  if (last?.fetched === today && !force) return last
  try {
    return await fetchStats()
  } catch (error) {
    console.warn(source, 'refresh unavailable:', error.message)
    if (force) process.exitCode = 1
    return last
  }
}
const [leetcode, cf] = await Promise.all([update('leetcode', contests), update('codeforces', codeforces)])
const snapshot = { leetcode, codeforces: cf }
if (JSON.stringify(existing) !== JSON.stringify(snapshot))
  await writeFile(cache, JSON.stringify(snapshot, null, 2) + '\n')
console.log(
  'LeetCode',
  leetcode?.fetched,
  leetcode?.solved,
  'Codeforces',
  cf?.fetched,
  cf?.solved,
  cf?.rating,
  cf?.submissions,
  cf?.difficulty,
  cf?.history.length,
)
