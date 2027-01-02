'use client'

import dynamic from 'next/dynamic'
import { useCallback, useMemo, useState } from 'react'
import { ArrowUpRight, Box, CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import type { CompanyProfile } from '@/data/procare'
import { SceneArt } from '@/components/cinematic/scene-art'
import { GraphicsBoundary } from '@/components/cinematic/graphics-boundary'
import { useScene } from '@/hooks/use-scene'
import { RealmHeading } from './realm-heading'
import { Counter } from './monument'

const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
const monthFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short' })
const step = 86_400_000
const Landscape = dynamic(() => import('@/components/three/contribution-landscape'), { ssr: false })

function calendar({ counts, start }: CompanyProfile['activity']) {
  const peak = Math.max(...counts)
  let streak = 0, longest = 0
  const days = counts.map((value, i) => {
    const date = new Date(Date.parse(start) + step * i)
    streak = value ? streak + 1 : 0
    longest = Math.max(longest, streak)
    return {
      date: dateFormat.format(date), value,
      month: date.getUTCDate() === 1 && i < counts.length - 6 ? monthFormat.format(date) : '',
      level: value === 0 ? 0 : Math.ceil(Math.sqrt(value / peak) * 5),
    }
  })
  return { days, peak: counts.indexOf(peak), longest, active: counts.filter(Boolean).length }
}

export function CompanyActivity({ company, role, url }: { company: CompanyProfile; role: string; url: string }) {
  const { activity, github } = company
  const { days, peak, longest, active } = useMemo(() => calendar(activity), [activity])
  const [selected, select] = useState(peak)
  const graph = useScene()
  const [ready, setReady] = useState(false)
  const [flat, setFlat] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const landscape = graph.render && ready && !flat
  const last = days.length - 1
  const current = days[selected]
  const summary = `${current.date} · ${current.value.toLocaleString('en-US')} contribution${current.value === 1 ? '' : 's'}`
  const account = `https://github.com/${github.owner}`
  const repos = [...github.repositories].sort((a, b) => Number(a.fork) - Number(b.fork) || a.name.localeCompare(b.name))
  return (
    <section id="procare" className="realm company-activity" aria-labelledby="procare-title" tabIndex={-1}>
      <div className="realm-inner">
        <div className="company-intro">
          <SceneArt scene="observatory" focus={Math.sqrt(current.value / Math.max(days[peak].value, 1))} />
          <RealmHeading id="procare" caption="Company activity" />
          <p className="company-role">{role}</p>
          <div className="company-links">
            <a className="script-link" href={url} target="_blank" rel="noopener noreferrer">
              ProCare <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="script-link" href={account} target="_blank" rel="noopener noreferrer">
              @{github.owner} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="activity-total">
            <Counter value={activity.total} />
            <div>
              <p>Company contributions on GitHub</p>
              <small>{days[0].date} – {days[last].date}</small>
            </div>
          </div>
        </div>
        <div className="activity-metrics">
          <span><b>{active}</b> active days</span>
          <span><b>{longest}</b> days in a row</span>
          <button className="activity-peak" type="button" onClick={() => select(peak)}>Peak day <b>{days[peak].value}</b></button>
          <div className="activity-switch activity-views" role="group" aria-label="Contribution display"
            style={{ visibility: graph.available ? 'visible' : 'hidden' }}>
            <button type="button" aria-pressed={!flat} onClick={() => setFlat(false)}><Box size={16} aria-hidden="true" />3D</button>
            <button type="button" aria-pressed={flat} onClick={() => setFlat(true)}><CalendarDays size={16} aria-hidden="true" />Calendar</button>
          </div>
        </div>
        <div className="activity-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.ceil(days.length / 7)}, 1fr)` }}>
          {days.map(({ month }, i) => month && <span key={i} style={{ gridColumn: Math.floor(i / 7) + 1 }}>{month}</span>)}
        </div>
        <div className="activity-stage" ref={graph.mount} role="slider" aria-label="Company contributions by day" tabIndex={0}
          aria-description="Up and down change the day. Left and right change the week. Home and End select the first and last dates."
          aria-valuemin={0} aria-valuemax={last} aria-valuenow={selected} aria-valuetext={summary}
          onKeyDown={event => {
            const positions: Record<string, number> = { ArrowLeft: selected - 7, ArrowRight: selected + 7,
              ArrowUp: selected - 1, ArrowDown: selected + 1, Home: 0, End: last }
            if (!Object.hasOwn(positions, event.key)) return
            event.preventDefault()
            select(Math.min(last, Math.max(0, positions[event.key])))
          }}>
          {!landscape && <div className="activity-grid" aria-hidden="true">
            {days.map(({ date, level }, i) => (
              <i key={date} data-level={level} data-selected={i === selected}
                onPointerEnter={event => { if (event.pointerType === 'mouse') select(i) }} onClick={() => select(i)} />
            ))}
          </div>}
          {graph.render && (!flat || ready) && <div className="activity-landscape" aria-hidden="true" data-show={landscape}>
            <GraphicsBoundary onFailure={graph.onFailure}>
              <Landscape days={days} selected={selected} select={select} detail={graph.detail} active={graph.active && !flat}
                onReady={onReady} onFailure={graph.onFailure} />
            </GraphicsBoundary>
          </div>}
        </div>
        <div className="activity-inspect">
          <div className="activity-controls">
            <button type="button" aria-label="Previous day" disabled={!selected} onClick={() => select(selected - 1)}>
              <ChevronLeft size={17} />
            </button>
            <output>{summary}</output>
            <button type="button" aria-label="Next day" disabled={selected === last} onClick={() => select(selected + 1)}>
              <ChevronRight size={17} />
            </button>
          </div>
          <div className="activity-key" aria-hidden="true">
            Less {[0, 1, 2, 3, 4, 5].map(level => <i key={level} data-level={level} />)} More
          </div>
        </div>
        <p className="activity-caption">
          The company total includes any private activity ProCare shares on GitHub.
          {' '}<a href="https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference" target="_blank" rel="noopener noreferrer">How GitHub counts</a>
        </p>
        <details className="company-repos">
          <summary>
            <span>{repos.length} public repositories · {repos.filter(repo => repo.fork).length} forks</span>
            <ChevronDown size={19} aria-hidden="true" />
          </summary>
          <ul>
            {repos.map(repo => <li key={repo.name}>
              <a href={`${account}/${repo.name}`} target="_blank" rel="noopener noreferrer">
                <span>{repo.name} <ArrowUpRight size={15} aria-hidden="true" /></span>
                <small>{[repo.language, repo.fork && 'Fork', repo.archived && 'Archived'].filter(Boolean).join(' · ')}</small>
              </a>
            </li>)}
          </ul>
        </details>
      </div>
    </section>
  )
}
