'use client'

import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ProjectRelic } from '@/components/cinematic/project-relic'
import { useRealm } from '@/components/realm-provider'
import type { Project } from '@/data/portfolio'
import { ordinal } from '@/data/realms'

export function CaseStudy({ projects, slug }: { projects: Project[]; slug: string }) {
  const { open } = useRealm()
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  const change = (delta: number) => open({ project: projects[(index+delta+projects.length)%projects.length].slug })
  return (
    <div className="case-layout">
      <div className="case-art">
        <div className="case-visual" key={slug}><ProjectRelic form={project.form} expanded /></div>
        <div className="gallery-controls">
          <button type="button" aria-label="Previous case study" onClick={() => change(-1)}><ArrowLeft size={19} aria-hidden="true" /></button>
          <p className="micro"><span>{ordinal(index+1)}</span> / {ordinal(projects.length)}</p>
          <button type="button" aria-label="Next case study" onClick={() => change(1)}><ArrowRight size={19} aria-hidden="true" /></button>
        </div>
      </div>
      <article className="case-text" key={project.slug} aria-live="polite" tabIndex={0} data-lenis-prevent>
        <p className="eyebrow">{project.archived && 'Archived · '}{project.phase}{project.stars > 0 && ` · ★ ${project.stars}`}</p>
        <DialogTitle>{project.title}</DialogTitle>
        <DialogDescription>{project.overview}</DialogDescription>
        {[["The problem",project.problem],["Technical approach",project.approach],["Technology stack",project.stack.join(' · ')],["Result",project.outcome]].map(([heading,copy]) => (
          <div className="case-detail" key={heading}>
            <h3>{heading}</h3>
            <p>{copy}</p>
          </div>
        ))}
        <div className="case-links">
          <a className="script-link" href={project.path}>Full case study <ArrowUpRight size={18} aria-hidden="true" /></a>
          <a className="script-link" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
            View repository <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          {project.link && <a className="script-link" href={project.link} target="_blank" rel="noopener noreferrer">
            {project.linkTitle || 'Open website'} <ArrowUpRight size={18} aria-hidden="true" />
          </a>}
        </div>
      </article>
    </div>
  )
}
