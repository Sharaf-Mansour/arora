import { expect, test } from 'bun:test'
import { findVideos, orderVideos, searchActivity } from '../lib/activity-search'
import { matchingTitles } from '../lib/playtime'
import { library, replays } from '../data/gaming'
import content from '../data/content.json'
import snapshot from '../data/youtube.json'

const channel = { ...snapshot, ...content.profile.youtube }
const data = { games: library.games, replays }
const lookup = term => searchActivity(term, channel, data)

test('Steam results keep absolute playtime ranks and point to the right app', () => {
  const games = [
    { id: 10, title: 'Other', minutes: 12000 },
    { id: 730, title: 'Counter-Strike 2', minutes: 180 },
    { id: 20, title: 'Counter-Strike™: Source', minutes: 121 },
    { id: 30, title: 'Age of Empires II: Definitive Edition', minutes: 90 },
    { id: 40, title: 'Café', minutes: 55 },
  ]
  for (const term of ['counter strike 2', 'CS2', '730', 'counterstrike2']) {
    expect(matchingTitles(games, term)).toEqual([{ ...games[1], rank: 2 }])
  }
  expect(matchingTitles(games, 'age empires')[0].rank).toBe(4)
  expect(matchingTitles(games, 'cafe')[0].rank).toBe(5)
  const results = searchActivity('games counter-strike', channel, { games, replays })
  expect(results.map(hit => hit.target)).toEqual([{ id: 'game-records', appId: 730 }, { id: 'game-records', appId: 20 }])
  expect(results.map(hit => hit.detail)).toEqual(['Steam · #2 · 3 h', 'Steam · #3 · 2 h'])
  const last = library.games.at(-1)
  expect(lookup('steam ' + last.id)[0].target.appId).toBe(last.id)
})

test('video search accepts either title, category or ID and deduplicates shared credits', () => {
  const clip = { id: 'abcdefghijk', title: 'Original title', duration: '1:10' }
  const featured = { ...clip, category: 'Green Guardians', title: 'The PlasticDash pitch' }
  const older = { id: 'oldfeatured', category: 'Art', title: 'Older video', duration: '2:24' }
  const sample = { featured: [featured, older], uploads: [clip] }
  for (const term of ['plasticdash', 'original', 'guardians green', clip.id]) {
    expect(findVideos(sample, term)).toEqual([clip])
  }
  expect(findVideos(sample, 'older')).toEqual([older])
  expect(findVideos(sample, 'absent')).toEqual([])
  for (const row of channel.featured) {
    expect(lookup('youtube ' + row.id)).toHaveLength(1)
    expect(lookup('youtube ' + row.id)[0].target).toEqual({ id: 'youtube', videoId: row.id })
  }
})

test('ARORA OS accepts bare years and scoped lookups without duplicate or unrelated results', () => {
  for (const { year } of replays) {
    const target = { id: 'steam-replay', year }
    expect(lookup(String(year))[0].target).toEqual(target)
    expect(lookup(' replay  ' + year)[0].target).toEqual(target)
    expect(lookup('STEAM REPLAY ' + year)[0].target).toEqual(target)
  }
  expect(lookup('steam').map(hit => hit.target.appId)).toEqual(library.games.slice(0, 8).map(item => item.id))
  expect(lookup('youtube').map(hit => hit.target.videoId)).toEqual(channel.featured.map(item => item.id))
  expect(lookup('replay').map(hit => hit.target.year)).toEqual(replays.map(item => item.year))
  for (const term of ['', 'zzz-unfindable-zzz', '???', 'replay 0000', 'x']) expect(lookup(term)).toEqual([])
})

test('video ordering is stable, understands hour-long videos and leaves upload order intact', () => {
  const uploads = [
    { id: 'A', title: 'C# collection checking', duration: '2:00' },
    { id: 'B', title: 'Can code', duration: '1:00:00' },
    { id: 'C', title: 'Short', duration: '0:44' },
    { id: 'D', title: 'Equal length', duration: '2:00' },
    { id: 'E', title: 'Long', duration: '59:59' },
  ]
  const ids = order => orderVideos(uploads, order).map(v => v.id).join('')
  expect(ids('Oldest')).toBe('EDCBA')
  expect(ids('Shortest')).toBe('CADEB')
  expect(ids('Longest')).toBe('BEADC')
  expect(ids('Newest')).toBe('ABCDE')
  expect(findVideos({ featured: [], uploads }, 'C#')).toEqual([uploads[0]])
})
