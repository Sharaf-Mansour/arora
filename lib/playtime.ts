import type { SteamLibrary } from '@/data/steam-library'

export const pageSize = 6

const hours = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
export const totalHours = (minutes: number) => hours.format(Math.round(minutes / 6) / 10)
export const duration = (minutes: number) => minutes < 60 ? `${minutes} min` : `${totalHours(minutes)} h`

const normalize = (value: string) => value.toLowerCase().replace(/[™®©]/g, '').replace(/\s+/g, ' ').trim()

export function matchingTitles(games: SteamLibrary['games'], query: string) {
  const term = normalize(query)
  return games.map((game, index) => ({ ...game, rank: index + 1 }))
    .filter(game => !term || normalize(game.title).includes(term) || String(game.id) === term)
}
