import Image from 'next/image'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import type { Project } from '@/data/portfolio'
import type { Crumb } from './structured-data'

export function ReadingHeader({ crumbs, title, artwork, children }: {
  crumbs: Crumb[]; title: string; artwork: string; children: React.ReactNode
}) {
  return (
    <header className="reading-hero">
      <Image className="reading-art" src={artwork} fill preload unoptimized alt="" />
      <nav className="eyebrow" aria-label="Breadcrumb">
        {crumbs.map(({ name, path }, index) => index === crumbs.length - 1
          ? <span key={path} aria-current="page">{name}</span>
          : <a key={path} href={path}>{name}<ChevronRight size={14} aria-hidden="true" /></a>)}
      </nav>
      <h1 className="engraved">{title}</h1>
      {children}
    </header>
  )
}

export function ProjectList({ projects, heading: Heading = 'h2' }: { projects: Project[]; heading?: 'h2' | 'h3' }) {
  return (
    <ul className="study-list">
      {projects.map(project => (
        <li key={project.slug}>
          <a href={project.path}>
            <span className="eyebrow">{project.archived && 'Archived · '}{project.domain}</span>
            <div>
              <Heading className="font-serif">{project.title}</Heading>
              <p>{project.overview}</p>
              <small>{project.stack.join(' · ')}</small>
            </div>
            <ArrowUpRight aria-hidden="true" strokeWidth={1.5} size={25} />
          </a>
        </li>
      ))}
    </ul>
  )
}
