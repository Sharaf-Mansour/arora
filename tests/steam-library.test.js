import { expect, test } from 'bun:test'
import { getOwnedGames, prepareLibrary } from '../scripts/refresh-library'
import { library, totalMinutes } from '../data/gaming'
import { steamLibrary } from '../data/steam-library'
import { steam } from '../data/steam'
import { duration, matchingTitles, pageSize, totalHours } from '../lib/playtime'

const response = (games, count = games.length) => Response.json({ response: { game_count: count, games } })
const sample = [
  { appid: 10, name: 'First', playtime_forever: 75, playtime_disconnected: 4 },
  { appid: 20, name: 'Second', playtime_forever: 80 },
  { appid: 30, name: 'Third', playtime_forever: 60, playtime_disconnected: 20 },
  { appid: 40, name: 'Hidden', playtime_forever: 180, is_private: true },
  { appid: 50, playtime_forever: 0 },
]

test('library requests are restricted to Valve and use the header for the local key', async () => {
  const rows = await getOwnedGames('test-only-value', (raw, options) => {
    const url = new URL(raw)
    expect(url.origin).toBe('https://api.steampowered.com')
    expect(url.searchParams.get('steamid')).toBe(steam.id)
    expect(url.searchParams.get('include_played_free_games')).toBe('1')
    expect(url.searchParams.get('include_free_sub')).toBe('1')
    expect(url.searchParams.get('include_appinfo')).toBe('1')
    expect(url.searchParams.get('skip_unvetted_apps')).toBe('0')
    expect(url.searchParams.has('key')).toBe(false)
    expect(raw).not.toContain('test-only-value')
    expect(new Headers(options.headers).get('x-webapi-key')).toBe('test-only-value')
    expect(options.redirect).toBe('error')
    return response(sample)
  })
  const saved = prepareLibrary(rows, '2027-01-01')
  expect(saved.games).toEqual([
    { id: 20, title: 'Second', minutes: 80 },
    { id: 30, title: 'Third', minutes: 80 },
    { id: 10, title: 'First', minutes: 79 },
  ])
  expect(duration(80)).toBe(duration(79))
  expect(duration(48)).toBe('48 min')
})

test('hidden, malformed, duplicate and partial results never become a library', async () => {
  await expect(getOwnedGames('  ')).rejects.toThrow('STEAM_WEB_API_KEY')
  for (const result of [
    new Response(null, { status: 403 }), new Response('<html>unexpected</html>'),
    Response.json({ response: {} }), response([]), response(sample, 100),
    response([sample[0], sample[0]]), response([{ ...sample[0], playtime_forever: -1 }]),
  ]) await expect(getOwnedGames('sample', () => result)).rejects.toThrow()
  await expect(getOwnedGames('sample', () => { throw new Error('sensitive details') })).rejects.toThrow('Steam library request failed')
  expect(() => steamLibrary.parse({ ...library, steamId: '0' })).toThrow()
  const privateRows = await getOwnedGames('sample', () => response([sample[3]]))
  expect(() => prepareLibrary(privateRows, '2027-01-01')).toThrow()
})

test('the January 1 Total Played capture includes software and matches the six owner-supplied rows', () => {
  // Use the original minutes so refreshing the public snapshot cannot invalidate this regression.
  const rows = [
    ['Dota 2', 1566669], ['Warframe', 108118], ['Counter-Strike 2', 76144],
    ['OBS Studio', 68100], ['Age of Empires II: Definitive Edition', 38317], ['PAYDAY 2', 25719],
  ]
  const saved = steamLibrary.parse({
    steamId: steam.id, asOf: '2027-01-01', source: 'api',
    games: rows.map(([title, minutes], index) => ({ id: index + 1, title, minutes })).reverse(),
  })
  expect(saved.games.map(game => game.title)).toEqual(rows.map(([title]) => title))
  expect(saved.games.map(game => duration(game.minutes))).toEqual([
    '26,111.2 h', '1,802 h', '1,269.1 h', '1,135 h', '638.6 h', '428.7 h',
  ])
})

test('the full snapshot is ordered before search and each result keeps its Steam rank', () => {
  expect(library.source).toBe('api')
  expect(library.games.length).toBeGreaterThan(pageSize)
  expect(library.games.every((row, i) => !i || row.minutes <= library.games[i - 1].minutes)).toBe(true)
  expect(totalHours(totalMinutes)).toBe(totalHours(library.games.reduce((sum, row) => sum + row.minutes, 0)))
  const seventh = library.games[pageSize]
  expect(matchingTitles(library.games, String(seventh.id))).toContainEqual({ ...seventh, rank: pageSize + 1 })
  const titles = [{ id: 1, title: 'Unrelated', minutes: 9 }, { id: 2, title: 'HITMAN™ 2', minutes: 5 }]
  expect(matchingTitles(titles, '  hitman  2 ')).toEqual([{ ...titles[1], rank: 2 }])
  expect(matchingTitles(titles, 'absent')).toEqual([])
})
