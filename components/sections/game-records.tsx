'use client'

import { useLayoutEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useRealm } from '@/components/realm-provider'
import { RealmLink } from '@/components/navigation'
import { SceneArt } from '@/components/cinematic/scene-art'
import type { Profile } from '@/data/portfolio'
import type { Replay } from '@/data/gaming'
import type { SteamLibrary } from '@/data/steam-library'
import { ordinal } from '@/data/realms'
import { duration, matchingTitles, pageSize, totalHours } from '@/lib/playtime'
import { Capsule } from './media-art'
import { RealmHeading } from './realm-heading'
import { SteamStatus } from './steam-record'

const number = (value: number) => value.toLocaleString('en-US')
const date = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
const measures = [
  { key: 'games', label: 'Games' }, { key: 'achievements', label: 'Achievements' },
  { key: 'streak', label: 'Streak days' },
] as const

function SteamReplay({ replays, selected, select, games }: {
  replays: Replay[]; selected: number; select: (index: number) => void; games: SteamLibrary['games']
}) {
  const current = replays[selected]
  const { cue, go } = useRealm()
  const [metric, setMetric] = useState<(typeof measures)[number]>(measures[0])
  const max = Math.max(1, ...replays.map(row => row[metric.key]))
  const remaining = 100 - current.top.reduce((sum, game) => sum + game.share, 0)
  return (
    <div className="steam-replay">
      <div className="activity-switch replay-measure" role="group" aria-label="Compare Steam Replay years by">
        {measures.map(item => (
          <button key={item.key} type="button" aria-pressed={item.key === metric.key}
            onClick={() => { setMetric(item); cue('key') }}>{item.label}</button>
        ))}
      </div>
      <div className="replay-years" role="group" aria-label="Steam Replay year">
        {replays.map((row, i) => (
          <button id={`replay-${row.year}`} key={row.year} type="button" aria-pressed={selected === i}
            aria-label={String(row.year)} aria-description={`${number(row[metric.key])} ${metric.label.toLowerCase()}`}
            onClick={() => { select(i); cue('key') }}>
            <strong>{number(row[metric.key])}</strong>
            <i aria-hidden="true" style={{ height: `${row[metric.key] * 62 / max}%` }} />
            <span>{row.year}</span>
          </button>
        )).reverse()}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <dl className="game-details" key={current.year}>
          <div><dt>Achievements</dt><dd>{number(current.achievements)}</dd></div>
          <div><dt>Rare</dt><dd>{current.rare}</dd></div>
          <div><dt>Longest streak</dt><dd>{current.streak} days</dd></div>
        </dl>
        <div className="replay-heading">
          <h3 className="font-serif">Share of playtime</h3>
          {remaining > 0 && <span>Other titles · {remaining}%</span>}
        </div>
        <div className="replay-strip" aria-hidden="true">
          {current.top.map(game => <i key={game.title} style={{ width: game.share + '%' }} />)}
        </div>
        <ol className="replay-titles">
          {current.top.map(game => {
            const matches = games.filter(row => row.title === game.title)
            // Older titles can disappear from a later public library snapshot.
            const match = matches.length === 1 ? matches[0] : undefined
            return (
              <li key={game.title}>
                <Capsule key={match?.id} id={match?.id} />
                <div>
                  {match ? (
                    <button type="button" title={`View lifetime hours for ${game.title}`}
                      onClick={() => go({ id: 'game-records', appId: match.id })}>
                      {game.title}<span className="sr-only"> · View lifetime hours</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  ) : game.title}
                  <small>{number(game.sessions)} sessions</small>
                </div>
                <strong>{game.share}%</strong>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function GameHours({ games }: { games: SteamLibrary['games'] }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const { cue, selection } = useRealm()
  useLayoutEffect(() => {
    if (selection?.id !== 'game-records') return
    const position = games.findIndex(item => item.id === selection.appId)
    if (position === -1) return
    setQuery('')
    setPage(Math.floor(position / pageSize))
  }, [games, selection])
  const matches = matchingTitles(games, query)
  const pages = Math.ceil(matches.length / pageSize)
  const first = page * pageSize
  const range = (i: number) => `${i * pageSize + 1}–${Math.min((i + 1) * pageSize, matches.length)}`
  function changePage(index: number) {
    setPage(index)
    cue('key')
  }

  return (
    <div className="library">
      <div className="library-controls">
        <label className="library-filter">
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label="Search Steam titles" placeholder="Search titles" value={query}
            onChange={event => { setQuery(event.target.value); setPage(0) }} />
        </label>
        {pages > 0 && <div className="library-pages">
          <button type="button" aria-label="Previous Steam titles" disabled={!page} onClick={() => changePage(page - 1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <select aria-label="Steam results range" value={page} onChange={event => changePage(Number(event.target.value))}>
            {Array.from({ length: pages }, (_, i) => (
              <option value={i} key={i}>{range(i)} of {number(matches.length)}</option>
            ))}
          </select>
          <button type="button" aria-label="Next Steam titles" disabled={page === pages - 1} onClick={() => changePage(page + 1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>}
      </div>
      <p className={pages ? 'sr-only' : 'library-empty'} role="status">
        {pages ? `Showing ${range(page)} of ${matches.length} Steam titles` : 'No played titles match your search.'}
      </p>
      <ol className="game-hours" aria-label="Steam titles by total playtime">
        {matches.slice(first, first + pageSize).map(game => (
          <li key={game.id} value={game.rank}>
            <a id={`steam-app-${game.id}`} href={`https://store.steampowered.com/app/${game.id}/`} target="_blank" rel="noopener noreferrer">
              <span className="micro"><span className="sr-only">Rank </span>{ordinal(game.rank)}</span>
              <Capsule id={game.id} />
              <span className="game-name">{game.title}</span>
              <b title={`${number(game.minutes)} minutes`}>{duration(game.minutes)}</b>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <i aria-hidden="true" style={{ width: `${100 * game.minutes / games[0].minutes}%` }} />
          </li>
        ))}
      </ol>
    </div>
  )
}

export function GameRecords({ library, replays, steam }: {
  library: SteamLibrary; replays: Replay[]; steam: Profile['steam']
}) {
  const { steamReplay: annual, selection } = useRealm()
  const [selected, select] = useState(0)
  useLayoutEffect(() => {
    if (selection?.id !== 'steam-replay') return
    const index = replays.findIndex(row => row.year === selection.year)
    if (index !== -1) select(index)
  }, [selection, replays])
  const current = replays[selected]
  const { games, asOf } = library
  return (
    <section id="game-records" tabIndex={-1} className="realm game-records" aria-labelledby="game-records-title">
      <span id="steam-replay" className="replay-anchor" aria-hidden="true" />
      <div className="realm-inner steam-layout">
        <div className="steam-intro">
          <RealmHeading id="game-records" caption={`Playtime · ${steam.url.split('/').at(-1)}`} />
        </div>
        <div className="steam-selector">
          <nav className="activity-switch" aria-label="Steam views">
            <RealmLink to="game-records" aria-current={!annual ? 'location' : undefined}>Game hours</RealmLink>
            <RealmLink to="steam-replay" aria-current={annual ? 'location' : undefined}>Steam Replay</RealmLink>
          </nav>
          <SteamStatus />
        </div>
        <div className="steam-vault">
          <SceneArt scene="arena" focus={annual ? selected + 1 : 0} />
          <div className="steam-totals" key={annual ? current.year : 'library'}>
            {annual ? (
              <>
                <p className="eyebrow">Games played in {current.year}</p>
                <strong className="engraved">{current.games}</strong>
                <p>{current.newGames} played for the first time{current.sessions && ` · ${number(current.sessions)} sessions`}</p>
                <a className="script-link" href={`https://store.steampowered.com/yearinreview/${steam.id}/${current.year}`}
                  target="_blank" rel="noopener noreferrer">Steam Replay {current.year} <ArrowUpRight size={16} aria-hidden="true" /></a>
              </>
            ) : (
              <>
                <p className="eyebrow">Total hours played</p>
                <strong className="engraved">{totalHours(steam.totalMinutes)}</strong>
                <p>{number(games.length)} titles played · {games.filter(game => game.minutes > 6000).length} over 100 hours</p>
                <a className="script-link" href={`${steam.url}/games/?tab=all`} target="_blank" rel="noopener noreferrer">
                  Steam library <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <p className="activity-caption">Includes offline play and software · <time dateTime={asOf}>{date.format(new Date(asOf))}</time></p>
              </>
            )}
          </div>
        </div>
        <div className="steam-data">
          <div hidden={annual}><GameHours games={games} /></div>
          {annual && <SteamReplay replays={replays} selected={selected} select={select} games={games} />}
        </div>
      </div>
    </section>
  )
}
