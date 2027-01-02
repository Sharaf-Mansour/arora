'use client'

import { useState } from 'react'
import { ArrowDown, Brain, ChartNoAxesCombined, ChessKnight, Compass, Crosshair, Gem, Shield } from 'lucide-react'
import Image from 'next/image'
import type { Profile } from '@/data/portfolio'
import { RealmHeading } from './realm-heading'
import { SteamRecord } from './steam-record'
import { useRealm } from '@/components/realm-provider'
import { RealmLink } from '@/components/navigation'

const levels = [[50,9],[20,29],[80,29],[50,49],[20,69],[80,69],[50,89]]
const icons = [ChessKnight, Compass, Brain, Crosshair, Shield, Gem, ChartNoAxesCombined]
const connections = [[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,6]]
const paths = [[],[0],[1],[0,1,2,3],[0,1,2,3,4],[0,1,2,3,5],[0,1,2,3,4,5,6,7]]

export function Gamer({ profile }: { profile: Profile }) {
  return (
    <section id="gamer" tabIndex={-1} className="realm gamer" aria-labelledby="gamer-title">
      <div className="realm-inner">
        <Talents profile={profile} />
      </div>
    </section>
  )
}

function Talents({ profile }: { profile: Profile }) {
  const [selected, setSelected] = useState(0)
  const { cue } = useRealm()
  const talent = profile.talents[selected]
  if (!talent) return null
  return (
    <div className="relative">
      <div className="gamer-world" aria-hidden="true">
        <Image src="/realms/foundation.webp" alt="" fill unoptimized data-camera className="object-cover" />
      </div>
      <div className="gamer-layout">
        <div>
          <RealmHeading id="gamer" caption="Competitive instinct" />
          <SteamRecord steam={profile.steam} />
          <p className="prose-copy">{profile.gamer}</p>
          <nav className="gamer-jumps" aria-label="Gaming and videos">
            <RealmLink to="game-records" className="script-link">Steam library <ArrowDown size={15} aria-hidden="true" /></RealmLink>
            <RealmLink to="steam-replay" className="script-link">Steam Replay <ArrowDown size={15} aria-hidden="true" /></RealmLink>
            <RealmLink to="youtube" className="script-link">YouTube <ArrowDown size={15} aria-hidden="true" /></RealmLink>
            <a className="script-link" href={profile.gamerSource} target="_blank" rel="noopener noreferrer">My story ↗</a>
          </nav>
        </div>
        <div className="talent-tree" role="group" aria-label="Explore competitive talents">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {connections.map(([a,b],i) => (
              <path key={i} pathLength="1" d={`M${levels[a].join(' ')} L${levels[b].join(' ')}`} vectorEffect="non-scaling-stroke" data-active={paths[selected].includes(i)} />
            ))}
          </svg>
          {profile.talents.slice(0, levels.length).map((item,i) => {
            const Icon = icons[i]
            return (
              <button type="button" key={item.name} style={{ left: `${levels[i][0]}%`, top: `${levels[i][1]}%` }}
                aria-controls="talent-info" aria-pressed={selected === i} onClick={() => { setSelected(i); cue('key') }}>
                <i><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></i>
                <span>{item.name}</span>
              </button>
            )
          })}
        </div>
        <div className="talent-info" id="talent-info" aria-live="polite">
          <div key={talent.name} className="record-inner">
            <h3 className="font-serif">{talent.name}</h3>
            <p className="prose-copy">{talent.description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
