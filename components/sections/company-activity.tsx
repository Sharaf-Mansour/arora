'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import type { CompanyProfile } from '@/data/procare'

const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' })
const monthFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short' })
const step = 86_400_000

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

export function CompanyActivity({ company }: { company: CompanyProfile }) {
  const { activity, github } = company
  const { days, peak, longest, active } = useMemo(() => calendar(activity), [activity])
  const [selected, select] = useState(peak)
  const last = days.length - 1
  const current = days[selected]
  const summary = `${current.date} · ${current.value.toLocaleString('en-US')} contribution${current.value === 1 ? '' : 's'}`
  const account = `https://github.com/${github.owner}`
  const repos = [...github.repositories].sort((a, b) => Number(a.fork) - Number(b.fork) || a.name.localeCompare(b.name))
  return (
    <article id="procare" className="company-activity" aria-labelledby="company-title" tabIndex={-1}>
      <div className="activity-heading">
        <div>
          <p className="eyebrow">Company activity · GitHub</p>
          <h3 id="company-title" className="font-serif">ProCare Experts</h3>
          <a className="script-link" href={account} target="_blank" rel="noopener noreferrer">
            @{github.owner} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="activity-total">
          <strong className="engraved">{activity.total.toLocaleString('en-US')}</strong>
          <p>Contributions on the company account</p>
          <small>{days[0].date} – {days[last].date}</small>
        </div>
      </div>
      <div className="activity-metrics">
        <span><b>{active}</b> active days</span>
        <span><b>{longest}</b> days in a row</span>
        <button type="button" onClick={() => select(peak)}>Peak day <b>{days[peak].value}</b></button>
      </div>
      <div className="activity-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.ceil(days.length / 7)}, 1fr)` }}>
        {days.map(({ month }, i) => month && <span key={i} style={{ gridColumn: Math.floor(i / 7) + 1 }}>{month}</span>)}
      </div>
      <div className="activity-grid" role="slider" aria-label="Company contributions by day" tabIndex={0}
        aria-valuemin={0} aria-valuemax={last} aria-valuenow={selected} aria-valuetext={summary}
        onKeyDown={event => {
          const positions: Record<string, number> = { ArrowLeft: selected - 7, ArrowRight: selected + 7,
            ArrowUp: selected - 1, ArrowDown: selected + 1, Home: 0, End: last }
          if (!Object.hasOwn(positions, event.key)) return
          event.preventDefault()
          select(Math.min(last, Math.max(0, positions[event.key])))
        }}>
        {days.map(({ date, level }, i) => (
          <i key={date} data-level={level} data-selected={i === selected} aria-hidden="true"
            onPointerEnter={event => { if (event.pointerType === 'mouse') select(i) }} onClick={() => select(i)} />
        ))}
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
        GitHub counts several kinds of activity across this account, including contributions to private work when shared.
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
    </article>
  )
}
