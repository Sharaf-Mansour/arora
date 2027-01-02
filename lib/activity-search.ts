import type { Replay } from '@/data/gaming'
import type { Profile } from '@/data/portfolio'
import type { SteamLibrary } from '@/data/steam-library'
import { duration, matchingTitles, textMatcher } from './playtime'

export type ActivityTarget =
  | { id: 'game-records'; appId: number }
  | { id: 'steam-replay'; year: number }
  | { id: 'youtube'; videoId: string }

export type ActivityData = { games: SteamLibrary['games']; replays: Replay[] }
type Channel = Profile['youtube']
type Result = { target: ActivityTarget; title: string; detail: string; key: string }

export const videoOrders = ['Newest', 'Oldest', 'Shortest', 'Longest'] as const
export type VideoOrder = (typeof videoOrders)[number]
type Clip = (Channel['uploads'] | Channel['featured'])[number]
const seconds = (item: Clip) => item.duration.split(':').reduce((total, part) => total * 60 + Number(part), 0)

export function orderVideos(items: Clip[], order: VideoOrder) {
  if (order === 'Newest') return items
  if (order === 'Oldest') return [...items].reverse()
  const direction = order === 'Shortest' ? 1 : -1
  return [...items].sort((left, right) => direction * (seconds(left) - seconds(right)))
}

// Editorial titles and the public upload title can differ. Match either, but
// always return a video once, even if it also features in the curated queue.
export function findVideos({ featured, uploads }: Channel, query: string) {
  const ids = new Set(uploads.map(video => video.id))
  const all = [...uploads, ...featured.filter(video => !ids.has(video.id))]
  const matches = textMatcher(query)
  return all.filter(video => {
    if (video.id.toLowerCase() === query.trim().toLowerCase()) return true
    const pick = featured.find(item => item.id === video.id)
    return matches([video.title, pick?.title, pick?.category].join(' '))
  })
}

export function searchActivity(query: string, channel: Channel, { games, replays }: ActivityData) {
  const raw = query.toLowerCase().trim()
  const scope = /^(?:steam\s+(?=replay\b))?(steam|games|replay|youtube)(?:\s+|$)/.exec(raw)
  const term = raw.slice(scope?.[0].length ?? 0)
  const source = scope?.[1]
  const results: Result[] = []
  if (!source && term.length < 2) return results

  if (source === 'replay' || !source) {
    for (const row of replays.filter(row => String(row.year).startsWith(term))) {
      results.push({ key: 'year-' + row.year, title: 'Steam Replay ' + row.year,
        detail: `${row.games} games · ${row.streak}-day streak`, target: { id: 'steam-replay', year: row.year } })
    }
  }
  if (!source || source === 'steam' || source === 'games') {
    const matches = matchingTitles(games, term)
    const byId = matches.find(game => String(game.id) === term)
    for (const game of (byId ? [byId] : matches).slice(0, 8)) {
      results.push({ key: 'app-' + game.id, title: game.title, detail: `Steam · #${game.rank} · ${duration(game.minutes)}`,
        target: { id: 'game-records', appId: game.id } })
    }
  }
  if (!source || source === 'youtube') {
    for (const video of (term ? findVideos(channel, term) : channel.featured).slice(0, 8)) {
      results.push({ key: 'video-' + video.id, title: video.title, detail: 'YouTube · ' + video.duration,
        target: { id: 'youtube', videoId: video.id } })
    }
  }
  return results
}
