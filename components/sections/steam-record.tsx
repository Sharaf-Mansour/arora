'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Hourglass } from 'lucide-react'
import { totalHours } from '@/lib/playtime'
import type { Profile } from '@/data/portfolio'
import type { SteamPresence } from '@/data/steam'
import { useVisible } from '@/hooks/use-visible'

const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const labels = { 'in-game': 'In game', offline: 'Offline', online: 'Online' }

export function SteamStatus() {
  const container = useRef<HTMLSpanElement>(null)
  const visible = useVisible(container)
  const [presence, setPresence] = useState<SteamPresence | null>()
  useEffect(() => {
    if (!visible) return
    const controller = new AbortController()
    async function check() {
      let result: SteamPresence | null = null
      try {
        const response = await fetch('/api/steam', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        })
        if (response.ok) result = await response.json()
      } catch {
        // Keep the dated record available even when Steam or the network is down.
      }
      if (!controller.signal.aborted) setPresence(result)
    }
    setPresence(undefined)
    void check()
    const timer = window.setInterval(check, 60_000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [visible])

  const status = presence ? presence.detail ?? labels[presence.state]
    : presence === null ? 'Status unavailable' : 'Checking…'
  return (
    <span ref={container} role="status" className="steam-status" data-nosnippet="" data-state={presence?.state}
      title={presence ? `Checked ${new Date(presence.checkedAt).toLocaleString()}` : undefined}>
      {status}{presence?.game && ` · ${presence.game}`}
    </span>
  )
}

export function SteamRecord({ steam }: { steam: Profile['steam'] }) {
  return (
    <div className="steam-record">
      <div className="steam-heading">
        <a className="script-link" href={steam.url} target="_blank" rel="noopener noreferrer">
          Steam · {steam.url.split('/').at(-1)} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <SteamStatus />
      </div>
      <p className="hours" title={`Library as of ${steam.libraryAsOf}`}><Hourglass size={22} aria-hidden="true" /> {totalHours(steam.totalMinutes)} hours on Steam</p>
      <p className="steam-stats">
        <span>Level {steam.level}</span>
        <span>{steam.games.toLocaleString('en-US')} games</span>
        <span>{steam.badges.toLocaleString('en-US')} badges</span>
      </p>
      <p className="steam-dates">
        <span>Joined <time dateTime={steam.memberSince}>{month.format(new Date(steam.memberSince))}</time></span>
        <span>Stats as of <time dateTime={steam.asOf}>{date.format(new Date(steam.asOf))}</time></span>
      </p>
    </div>
  )
}
