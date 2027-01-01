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
  const total = record.games.reduce((sum, game) => sum + game.hours, 0)
  return (
    <div className="playtime">
      <div className="game-grid">
        <div className="game-lead">
          <p className="eyebrow">Total played</p>
          <strong className="engraved">{hours.format(total)}</strong>
          <p>hours across my top {record.games.length} Steam titles</p>
          <Source href={`${steamUrl}/games/?tab=all`} label="Steam library" />
          <p className="activity-caption">As of <time dateTime={record.libraryAsOf}>{date.format(new Date(record.libraryAsOf))}</time></p>
        </div>
        <div>
          <h4 className="font-serif">Most played on Steam</h4>
          <ol className="game-hours" aria-label="Steam titles by total playtime">
            {record.games.map((game, index) => (
              <li key={game.id}>
                <a href={`https://store.steampowered.com/app/${game.id}/`} target="_blank" rel="noopener noreferrer">
                  <span className="micro" aria-hidden="true">{ordinal(index + 1)}</span>
                  <span>{game.title}</span>
                  <b>{hours.format(game.hours)} h</b>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {record.reviewedGames.length > 0 && <details className="other-games">
        <summary>Other games I’ve reviewed ({record.reviewedGames.length}) <ChevronDown size={18} aria-hidden="true" /></summary>
        <p className="activity-caption">Lifetime hours from public Steam reviews as of {date.format(new Date(record.asOf))}.</p>
        <ul className="game-hours">
          {record.reviewedGames.map(game => (
            <li key={game.id}>
              <a href={`${steamUrl}/recommended/${game.id}/`} target="_blank" rel="noopener noreferrer">
                <span>{game.title}</span>
                <b>{hours.format(game.hours)} h</b>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </details>}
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
