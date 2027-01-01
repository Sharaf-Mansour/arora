'use client'

import { useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Search, Swords } from 'lucide-react'
import { useRealm } from '@/components/realm-provider'
import type { Profile } from '@/data/portfolio'
import type { GamingRecord, Replay } from '@/data/gaming'
import { ordinal } from '@/data/realms'
import { duration, matchingTitles, pageSize, totalHours } from '@/lib/playtime'

const modes = ['Dota 2', 'Steam Replay', 'Game hours'] as const
const number = (value: number) => value.toLocaleString('en-US')
const date = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })

function Source({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="script-link" target="_blank" rel="noopener noreferrer">
      {label} <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  )
}

function DotaResults({ record }: { record: GamingRecord }) {
  const { dota } = record
  const matches = dota.wins + dota.losses
  return (
    <div className="game-grid">
      <div className="game-lead">
        <p className="eyebrow"><Swords size={18} aria-hidden="true" /> Dota 2 wins</p>
        <strong className="engraved">{number(dota.wins)}</strong>
        <p>Across {number(matches)} tracked matches with {dota.heroesPlayed} heroes</p>
        <dl className="game-details">
          <div><dt>Kills</dt><dd>{number(dota.kills)}</dd></div>
          <div><dt>Assists</dt><dd>{number(dota.assists)}</dd></div>
        </dl>
        <Source href={`https://www.opendota.com/players/${dota.playerId}`} label="OpenDota" />
        <p className="activity-caption">Public matches recorded by {date.format(new Date(record.asOf))}</p>
      </div>
      <div>
        <h4 className="font-serif">Most played heroes</h4>
        <table className="hero-stats">
          <thead><tr><th scope="col">Hero</th><th scope="col">Games</th><th scope="col">Wins</th><th scope="col">Win rate</th></tr></thead>
          <tbody>
            {dota.heroes.map(hero => {
              const rate = 100 * hero.wins / hero.games
              return (
                <tr key={hero.name}>
                  <th scope="row">{hero.name}</th>
                  <td>{number(hero.games)}</td>
                  <td>{number(hero.wins)}</td>
                  <td><span className="hero-bar" aria-hidden="true"><i style={{ width: rate + '%' }} /></span>{rate.toFixed(1)}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SteamReplay({ replays, steamId }: { replays: Replay[]; steamId: string }) {
  const [selected, select] = useState(0)
  const current = replays[selected]
  const { cue } = useRealm()
  return (
    <>
      <div className="replay-years" role="group" aria-label="Steam Replay year">
        {replays.map(({ year }, i) => (
          <button key={year} type="button" aria-pressed={selected === i} onClick={() => { select(i); cue('key') }}>{year}</button>
        ))}
      </div>
      <div className="game-grid" aria-live="polite">
        <div className="game-lead">
          <p className="eyebrow">Games played in {current.year}</p>
          <strong className="engraved">{current.games}</strong>
          <p>{current.newGames} played for the first time{current.sessions && ` · ${number(current.sessions)} total sessions`}</p>
          <dl className="game-details">
            <div><dt>Achievements</dt><dd>{number(current.achievements)}</dd></div>
            <div><dt>Rare</dt><dd>{current.rare}</dd></div>
            <div><dt>Longest streak</dt><dd>{current.streak} days</dd></div>
          </dl>
          <Source href={`https://store.steampowered.com/yearinreview/${steamId}/${current.year}`} label={`Steam Replay ${current.year}`} />
        </div>
        <div>
          <h4 className="font-serif">Share of playtime</h4>
          <div className="replay-strip" aria-hidden="true">
            {current.top.map(game => <i key={game.title} style={{ width: game.share + '%' }} />)}
          </div>
          <ol className="replay-titles">
            {current.top.map(game => <li key={game.title}>
              <div>{game.title}<small>{number(game.sessions)} sessions</small></div>
              <strong>{game.share}%</strong>
            </li>)}
          </ol>
        </div>
      </div>
    </>
  )
}

function GameHours({ record, steamUrl }: { record: GamingRecord; steamUrl: string }) {
  const { games, asOf } = record.library
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const { cue } = useRealm()
  const matches = matchingTitles(games, query)
  const pages = Math.ceil(matches.length / pageSize)
  const first = page * pageSize
  const total = games.reduce((sum, game) => sum + game.minutes, 0)
  const range = (i: number) => `${i * pageSize + 1}–${Math.min((i + 1) * pageSize, matches.length)}`
  function changePage(index: number) {
    setPage(index)
    cue('key')
  }

  return (
    <div className="playtime game-grid">
      <div className="game-lead">
        <p className="eyebrow">Total played</p>
        <strong className="engraved">{totalHours(total)}</strong>
        <p>hours across {number(games.length)} Steam titles</p>
        <dl className="game-details">
          <div><dt>Titles over 100 hours</dt><dd>{games.filter(game => game.minutes > 6000).length}</dd></div>
          <div><dt>Titles over 1,000 hours</dt><dd>{games.filter(game => game.minutes > 60000).length}</dd></div>
        </dl>
        <Source href={`${steamUrl}/games/?tab=all`} label="Steam library" />
        <p className="activity-caption">Includes offline play and software · <time dateTime={asOf}>{date.format(new Date(asOf))}</time></p>
      </div>
      <div className="library">
        <h4 className="font-serif">Most played on Steam</h4>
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
              <a href={`https://store.steampowered.com/app/${game.id}/`} target="_blank" rel="noopener noreferrer">
                <span className="micro"><span className="sr-only">Rank </span>{ordinal(game.rank)}</span>
                <span>{game.title}</span>
                <b title={`${number(game.minutes)} minutes`}>{duration(game.minutes)}</b>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function GameRecords({ record, replays, steam }: {
  record: GamingRecord; replays: Replay[]; steam: Profile['steam']
}) {
  const [mode, changeMode] = useState<typeof modes[number]>('Dota 2')
  const { cue } = useRealm()
  return (
    <article id="game-records" tabIndex={-1} className="game-records" aria-labelledby="game-title">
      <div className="activity-heading">
        <div>
          <p className="eyebrow">Steam · {steam.url.split('/').at(-1)}</p>
          <h3 id="game-title">The battle record</h3>
        </div>
        <div className="game-modes" role="group" aria-label="Game stats">
          {modes.map(label => (
            <button type="button" key={label} aria-pressed={mode === label} aria-controls="game-results"
              onClick={() => { changeMode(label); cue('key') }}>{label}</button>
          ))}
        </div>
      </div>
      <div id="game-results" role="region" aria-label={mode}>
        {mode === 'Dota 2' && <DotaResults record={record} />}
        {mode === 'Steam Replay' && <SteamReplay replays={replays} steamId={steam.id} />}
        {mode === 'Game hours' && <GameHours record={record} steamUrl={steam.url} />}
      </div>
    </article>
  )
}
