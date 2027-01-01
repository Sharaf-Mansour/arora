'use client'

import { useEffect, useRef, useState } from 'react'
import { useVisible } from '@/hooks/use-visible'
import { useRealm } from '@/components/realm-provider'
import { RealmHeading } from './realm-heading'
import type { Profile } from '@/data/portfolio'
import type { Inventory } from '@/data/github'

function Counter({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const visible = useVisible(anchor)
  const { animate } = useRealm()
  const [count, setCount] = useState(value)
  const finished = useRef(false)
  useEffect(() => {
    if (!animate || !visible || finished.current) return
    const start = performance.now()
    let frame: number
    function increment(now: number) {
      const progress = Math.min(1, (now - start)/1350)
      setCount(value * (1-(1-progress)**4))
      if (progress < 1) frame = requestAnimationFrame(increment)
      else finished.current = true
    }
    frame = requestAnimationFrame(increment)
    return () => { cancelAnimationFrame(frame); setCount(value) }
  }, [animate, visible, value])
  const format = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
  return (
    <span ref={anchor} className="engraved tally">
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true">{format(count)}</span>
    </span>
  )
}

export function Monument({ profile, github, snapshot, children }: {
  profile: Profile; github: Inventory; snapshot: boolean; children: React.ReactNode
}) {
  return (
    <section id="monument" className="realm monument" aria-labelledby="monument-title" tabIndex={-1}>
      <div className="realm-inner">
        <RealmHeading id="monument" caption="Achievements" />
        {(['Personal','Team'] as const).map((group) => (
          <div key={group} className="tally-band">
            <h3 className="eyebrow">{group} records</h3>
            <ul>
              {group === 'Personal' && <li>
                <a href={profile.github + '?tab=repositories'} target="_blank" rel="noopener noreferrer">
                  <Counter value={github.repositories.length} />
                  <span>Public repositories</span>
                  <small>{snapshot ? 'Snapshot with forks' : 'GitHub with forks'}<br />{github.asOf}</small>
                </a>
              </li>}
              {profile.achievements.filter((item) => item.group === group).map((item) => (
                <li key={item.label}>
                  <a href={item.source} target="_blank" rel="noopener noreferrer">
                    <Counter value={item.value} suffix={item.suffix} decimals={item.decimals} />
                    <span>{item.label}</span>
                    <small>{item.context}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {children}
      </div>
    </section>
  )
}
