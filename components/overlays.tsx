'use client'

import dynamic from 'next/dynamic'
import { useRef } from 'react'
import { ArrowUpRight, RotateCcw, Settings, X } from 'lucide-react'
import type { Profile, Project } from '@/data/portfolio'
import type { ActivityData } from '@/lib/activity-search'
import type { Inventory } from '@/data/github'
import { Repositories } from './sections/repositories'
import { ordinal, qualityLevels, realms, type Quality } from '@/data/realms'
import { useRealm } from './realm-provider'
import { RealmLink } from './navigation'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'
import { AroraOS } from './terminal/arora-os'
import { CaseStudy } from './sections/case-study'

const Laboratory = dynamic(() => import('./lab/laboratory'), {
  ssr: false, loading: () => <p className="eyebrow" role="status">Entering the laboratory…</p>,
})

function Preferences() {
  const { quality, detail, setQuality, animate, setMotion, webgl, sound, toggleSound, replay, abyss, transform } = useRealm()
  return (
    <div className="preferences">
      <div className="dialog-heading"><Settings size={23} aria-hidden="true" /><DialogTitle>Realm settings</DialogTitle></div>
      <DialogDescription>Choose how the realm renders on this device.</DialogDescription>
      <fieldset>
        <legend className="eyebrow">Graphics quality</legend>
        <ToggleGroup variant="outline" value={[quality]} onValueChange={(values) => { if (values[0]) setQuality(values[0] as Quality) }} aria-label="Graphics quality">
          {qualityLevels.map((option) => <ToggleGroupItem value={option} key={option}>{option}</ToggleGroupItem>)}
        </ToggleGroup>
        <p className="setting-detail">{!webgl ? 'WebGL unavailable. Using illustrated scenes.' : !animate ? 'Illustrated scenes while motion is reduced.' : `${quality === 'Auto' ? 'Automatic selection' : 'Selected quality'}: ${detail}. Resolution adjusts to frame rate.`}</p>
      </fieldset>
      <button type="button" className="setting-row" role="switch" aria-checked={!animate} onClick={() => setMotion(!animate)}>
        Reduce motion <span>{!animate ? 'On' : 'Off'}<i /></span>
      </button>
      <button type="button" className="setting-row" role="switch" aria-checked={sound} onClick={toggleSound}>
        Ambient sound <span>{sound ? 'On' : 'Off'}<i /></span>
      </button>
      {abyss && <button type="button" className="setting-row" onClick={() => transform(false)}>The Abyss <span>Restore imperial</span></button>}
      <button type="button" className="script-link" onClick={replay}><RotateCcw size={17} aria-hidden="true" />Replay intro{!animate && ' & enable motion'}</button>
    </div>
  )
}

function RealmMenu() {
  return (
    <div className="realm-menu">
      <DialogTitle>Realms</DialogTitle>
      <DialogDescription className="sr-only">Choose a destination</DialogDescription>
      <nav aria-label="Realm menu">
        {realms.map(({ name, id },i) => id === 'game-records' ? (
          <div className="steam-nav" key={id}>
            <RealmLink to={id}><span>{ordinal(i+1)}</span>{name}</RealmLink>
            <span aria-hidden="true">/</span>
            <RealmLink to="steam-replay" aria-label="Steam Replay">Replay<ArrowUpRight size={18} aria-hidden="true" /></RealmLink>
          </div>
        ) : (
          <RealmLink to={id} key={id}><span>{ordinal(i+1)}</span>{name}<ArrowUpRight size={18} aria-hidden="true" /></RealmLink>
        ))}
      </nav>
    </div>
  )
}

export function Overlays({ profile, projects, github, games, replays }: {
  profile: Profile; projects: Project[]; github: Inventory
} & ActivityData) {
  const { panel, open, panelClosed } = useRealm()
  const input = useRef<HTMLInputElement>(null)
  const kind = typeof panel === 'object' ? 'project' : panel
  return (
    <Dialog open={!!panel} onOpenChange={(value) => { if (!value) open(null) }}
      onOpenChangeComplete={value => { if (!value) panelClosed() }}>
      <DialogContent data-panel={kind} data-lenis-prevent className="realm-dialog" showCloseButton={false}
        initialFocus={panel === 'terminal' || panel === 'repositories' ? input : undefined}>
        <DialogClose className="dismiss" aria-label="Close"><X aria-hidden="true" size={21} strokeWidth={1.6} /></DialogClose>
        {panel === 'terminal' && <AroraOS input={input} profile={profile} games={games} replays={replays} />}
        {panel === 'repositories' && <Repositories input={input} github={github} profileUrl={profile.github} projects={projects} />}
        {panel === 'settings' && <Preferences />}
        {panel === 'menu' && <RealmMenu />}
        {panel === 'laboratory' && <Laboratory />}
        {panel && typeof panel === 'object' && <CaseStudy slug={panel.project} projects={projects} />}
      </DialogContent>
    </Dialog>
  )
}
