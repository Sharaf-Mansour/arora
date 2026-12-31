'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import type { Project } from '@/data/portfolio'
import { ordinal } from '@/data/realms'
import { useRealm } from '@/components/realm-provider'
import { ProjectRelic } from '@/components/cinematic/project-relic'
import { RealmHeading } from './realm-heading'

export function Creations({ projects, repoCount }: { projects: Project[]; repoCount: number }) {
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
      <Search size={16} aria-hidden="true" /> Browse {repoCount} public repositories
    </button>
  )
  if (!projects.length) return (
    <section id="creations" className="realm creations" tabIndex={-1}>
      <div className="realm-inner"><RealmHeading id="creations" caption="Public GitHub" />{browse}</div>
    </section>
  )
  const pages = Math.ceil(projects.length / columns)
  const pageFor = (index: number) => Math.min(Math.floor(index / columns), pages - 1)
  const page = pageFor(anchor)
  const first = page * columns
  const last = Math.min(first + columns, projects.length)
  const shift = (delta: number) => {
    cue('key')
    setAnchor((old) => ((pageFor(old) + delta + pages) % pages) * columns)
  }
  return (
    <section id="creations" className="realm creations" aria-labelledby="creations-title" aria-roledescription="carousel" tabIndex={-1}>
      <div className="realm-inner">
        <div className="creation-top">
          <RealmHeading id="creations" caption="Selected public repositories" />
          <div className="gallery-controls">
            <p aria-live="polite" className="micro"><span>{ordinal(first+1)}{last>first+1 && `–${ordinal(last)}`}</span> / {ordinal(projects.length)}</p>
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
            {projects.map((project, i) => (
              <div className="door" key={project.slug} inert={i < first || i >= last}>
                <button type="button" aria-haspopup="dialog" aria-label={`Open ${project.title} case study`} onClick={() => open({ project: project.slug })}>
                  <span className="archway">
                    <span className="project-order font-serif">{ordinal(i+1)}</span>
                    <ProjectRelic form={project.form} />
                  </span>
                  <span className="door-label">
                    <span className="micro">{project.domain}</span>
                    <span className="project-title font-serif">{project.title}</span>
                    <span className="script-link">Open case study <ArrowUpRight size={16} aria-hidden="true" /></span>
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="browse-repos">{browse}</div>
      </div>
    </section>
  )
}
