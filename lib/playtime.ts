import type { SteamLibrary } from '@/data/steam-library'

export const pageSize = 6

const hours = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
export const totalHours = (minutes: number) => hours.format(Math.round(minutes / 6) / 10)
export const duration = (minutes: number) => minutes < 60 ? `${minutes} min` : `${totalHours(minutes)} h`

const normalize = (value: string) => value.toLowerCase().replace(/[™®©]/g, '').replace(/\bc#/g, 'csharp')
  .normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function textMatcher(query: string) {
  const terms = normalize(query).split(' ').filter(Boolean)
  return (value: string) => {
    const text = normalize(value)
    return terms.length > 0 && (terms.every(term => text.includes(term))
      || text.replaceAll(' ', '').includes(terms.join('')))
  }
}

export function matchingTitles(games: SteamLibrary['games'], query: string) {
  const term = query.trim()
  const matches = textMatcher(term)
  return games.map((game, index) => ({ ...game, rank: index + 1 })).filter(game => {
    if (!term || String(game.id) === term || matches(game.title)) return true
    const initials = normalize(game.title).split(' ').map(word => word[0]).join('')
    return term.length >= 3 && initials === term.toLowerCase()
  })
}
