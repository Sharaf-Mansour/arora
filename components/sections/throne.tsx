'use client'

import { BriefcaseBusiness, ChevronDown, Layers3, Swords } from 'lucide-react'
import { useRef, type PointerEvent, type ReactNode } from 'react'
import type { Profile } from '@/data/portfolio'
import { ordinal, realms, type RealmId } from '@/data/realms'
import { RealmLink } from '@/components/navigation'
import { useRealm } from '@/components/realm-provider'
import { ThroneStage } from '@/components/cinematic/throne-stage'

function Inscription({ children, to, primary = false }: { children: ReactNode; to: RealmId; primary?: boolean }) {
  const { animate } = useRealm()
  const anchor = useRef<HTMLAnchorElement>(null)
  function attract(event: PointerEvent<HTMLAnchorElement>) {
    if (!animate || event.pointerType !== 'mouse') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - left - width / 2
    const y = event.clientY - top - height / 2
    event.currentTarget.style.translate = `${x * .05}px ${y * .12}px`
  }
  return (
    <RealmLink ref={anchor} to={to} className="inscription" data-primary={primary} onPointerMove={attract}
      onPointerLeave={() => { if (anchor.current) anchor.current.style.translate = '' }}>
      <span>{children}</span>
    </RealmLink>
  )
}

export function Throne({ profile }: { profile: Profile }) {
  return (
    <section id="throne" tabIndex={-1} className="throne" aria-labelledby="identity">
      <ThroneStage />
      <div className="hero-copy">
        <h1 id="identity">
          <span className="hero-name"><span className="name-rule" aria-hidden="true" />{profile.title}</span>{' '}
          <span className="hero-alias engraved font-serif">{profile.alias}</span>
        </h1>
        <p className="hero-epithet font-serif">{profile.epithet}</p>
        <div className="hero-ornament" aria-hidden="true"><i /></div>
        <p className="hero-statement text-pretty">{profile.statement}</p>
        <div className="hero-choices">
          <Inscription to="chronicle" primary><Swords size={19} strokeWidth={1.6} aria-hidden="true" />Enter My Realm</Inscription>
          <Inscription to="creations"><Layers3 size={19} strokeWidth={1.55} aria-hidden="true" />Explore My Creations</Inscription>
        </div>
      </div>
      <div className="hero-footer">
        <nav aria-label="Professional links" className="profile-links">
          <a href={profile.github} target="_blank" rel="noopener noreferrer"><i className="github" aria-hidden="true" /> GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><i className="linkedin" aria-hidden="true" /> LinkedIn</a>
          <RealmLink to="chronicle"><BriefcaseBusiness size={18} strokeWidth={1.6} aria-hidden="true" />View Career</RealmLink>
        </nav>
        <RealmLink to="chronicle" className="descend">
          <span>Scroll to descend</span>
          <span className="chevrons" aria-hidden="true"><ChevronDown /><ChevronDown /></span>
        </RealmLink>
        <div className="chapter-meter font-serif" aria-label={`Realm 1 of ${realms.length}`}>
          <strong>01</strong><i /><span>{ordinal(realms.length)}</span>
        </div>
      </div>
    </section>
  )
}
