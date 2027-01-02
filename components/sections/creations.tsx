'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Search, Star } from 'lucide-react'
import type { Project } from '@/data/portfolio'
import type { Inventory } from '@/data/github'
import { ordinal } from '@/data/realms'
import { useRealm } from '@/components/realm-provider'
import { ProjectRelic } from '@/components/cinematic/project-relic'
import { ProjectLink } from '@/components/project-link'
import { RealmHeading } from './realm-heading'

export function Creations({ projects, github }: { projects: Project[]; github: Inventory }) {
  const studies = new Map(projects.map(project => [project.repository, project]))
  // New popular repositories can lead immediately, even before a case study is written.
  const cards = github.repositories.filter(repo => !repo.fork && (repo.stars > 0 || studies.has(repo.name)))
  const [anchor, setAnchor] = useState(0)
  const [columns, setColumns] = useState(3)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const { open, cue } = useRealm()
  useEffect(() => {
    function measure() {
      const count = window.innerWidth < 680 ? 1 : window.innerWidth < 1080 ? 2 : 3
      setColumns(count)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const browse = (
    <button className="script-link" type="button" aria-haspopup="dialog" onClick={() => open('repositories')}>
      <Search size={16} aria-hidden="true" /> Browse {github.repositories.length} public repositories
    </button>
  )
  if (!cards.length) return (
    <section id="creations" className="realm creations" tabIndex={-1}>
      <div className="realm-inner"><RealmHeading id="creations" caption="Public GitHub" />{browse}</div>
    </section>
  )
  const pages = Math.ceil(cards.length / columns)
  const pageFor = (index: number) => Math.min(Math.floor(index / columns), pages - 1)
  const page = pageFor(anchor)
  const first = page * columns
  const last = Math.min(first + columns, cards.length)
  const shift = (delta: number) => {
    cue('key')
    setAnchor((old) => ((pageFor(old) + delta + pages) % pages) * columns)
  }
  return (
    <section id="creations" className="realm creations" aria-labelledby="creations-title" aria-roledescription="carousel" tabIndex={-1}>
      <div className="realm-inner">
        <div className="creation-top">
          <RealmHeading id="creations" caption="GitHub projects by stars" />
          <div className="gallery-controls">
            <p aria-live="polite" className="micro"><span>{ordinal(first+1)}{last>first+1 && `–${ordinal(last)}`}</span> / {ordinal(cards.length)}</p>
            <button type="button" aria-label="Previous projects" onClick={() => shift(-1)}><ArrowLeft size={22} strokeWidth={1.5} aria-hidden="true" /></button>
            <button type="button" aria-label="Next projects" onClick={() => shift(1)}><ArrowRight size={22} strokeWidth={1.5} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="door-gallery" onTouchStart={({ touches }) => {
          touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
        }} onTouchCancel={() => { touch.current = null }}
          onTouchEnd={({ changedTouches }) => {
            if (!touch.current) return
            const dx = touch.current.x - changedTouches[0].clientX
            const dy = touch.current.y - changedTouches[0].clientY
            if (Math.abs(dx) > Math.max(55, Math.abs(dy))) shift(Math.sign(dx))
            touch.current = null
          }}>
          <div className="doors" style={{ transform: `translateX(-${page * 100}%)` }}>
            {cards.map((repo, i) => {
              const project = studies.get(repo.name)
              const content = (
                <>
                  <span className="archway">
                    {repo.stars > 0 && <span className="project-order font-serif">
                      <Star size={15} fill="currentColor" aria-hidden="true" /> {repo.stars}<span className="sr-only"> GitHub stars</span>
                    </span>}
                    <ProjectRelic form={project?.form ?? (['cube','helix','orbit','beam'] as const)[i % 4]} />
                  </span>
                  <span className="door-label">
                    <span className="micro">{repo.archived && 'Archived · '}{project?.domain ?? repo.language ?? 'GitHub'}</span>
                    <span className="project-title font-serif">{project?.title ?? repo.name}</span>
                    <span className="script-link">{project ? 'Open case study' : 'View repository'} <ArrowUpRight size={16} aria-hidden="true" /></span>
                  </span>
                </>
              )
              return (
                <div className="door" key={repo.name} inert={i < first || i >= last}>
                  {project ? (
                    <ProjectLink project={project} aria-label={`Open ${project.title} case study`}>
                      {content}
                    </ProjectLink>
                  ) : (
                    <a href={`https://github.com/${github.owner}/${repo.name}`} target="_blank" rel="noopener noreferrer">{content}</a>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="browse-repos">
          <a className="script-link" href="/projects">All case studies <ArrowUpRight size={16} aria-hidden="true" /></a>
          {browse}
        </div>
      </div>
    </section>
  )
}
