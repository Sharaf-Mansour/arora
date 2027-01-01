'use client'

import { useEffect, useState, type RefObject } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useRealm } from '@/components/realm-provider'
import type { Inventory } from '@/data/github'
import type { Project } from '@/data/portfolio'

type Props = {
  input: RefObject<HTMLInputElement | null>
  github: Inventory
  profileUrl: string
  projects: Project[]
}

export function Repositories({ input, github, profileUrl, projects }: Props) {
  const { open } = useRealm()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [language, setLanguage] = useState('')
  // Switching from the terminal keeps the existing dialog open.
  useEffect(() => { input.current?.focus({ preventScroll: true }) }, [input])
  const { repositories } = github
  const featured = new Map(projects.map(project => [project.repository, project]))
  const forks = repositories.filter(repo => repo.fork).length
  const languages = [...new Set(repositories.flatMap(repo => repo.language ? [repo.language] : []))].sort()
  const search = query.trim().toLowerCase()
  const matches = repositories.filter(repo => {
    if (language && repo.language !== language) return false
    if (kind === 'forks' && !repo.fork) return false
    if (kind === 'sources' && repo.fork) return false
    if (kind === 'archived' && !repo.archived) return false
    const project = featured.get(repo.name)
    return [repo.name, repo.language, project?.title, project?.domain, ...(project?.stack ?? [])]
      .some(value => value?.toLowerCase().includes(search))
  })

  return (
    <div className="repository-index">
      <DialogTitle>Public repositories</DialogTitle>
      <DialogDescription>
        {repositories.length - forks} non-forks · {forks} forks<br />GitHub as of {github.asOf}
      </DialogDescription>
      <div className="repository-filters">
        <label>
          <Search size={17} aria-hidden="true" />
          <input ref={input} type="search" aria-label="Search repositories" placeholder="Search repositories"
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="Repository type" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="all">All types</option>
          <option value="sources">Non-forks</option>
          <option value="forks">Forks</option>
          <option value="archived">Archived</option>
        </select>
        <select aria-label="Primary language" value={language} onChange={event => setLanguage(event.target.value)}>
          <option value="">Language</option>
          {languages.map(name => <option key={name}>{name}</option>)}
        </select>
      </div>
      <div className="repository-summary">
        <span role="status">{matches.length} of {repositories.length} · Most stars first</span>
        <a href={profileUrl + '?tab=repositories'} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
      <ul key={JSON.stringify([query, kind, language])} className="repository-rows" data-lenis-prevent tabIndex={0} aria-label="Matching repositories">
        {matches.map(repo => {
          const project = featured.get(repo.name)
          return (
            <li key={repo.name}>
              <div>
                <a href={profileUrl + '/' + repo.name} target="_blank" rel="noopener noreferrer">
                  {repo.name} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <small>
                  {[repo.stars > 0 && `★ ${repo.stars}`, repo.fork && 'Fork', repo.archived && 'Archived', repo.language].filter(Boolean).join(' · ')}
                  {repo.pushedAt && <time dateTime={repo.pushedAt}>{repo.pushedAt.slice(0, 10)}</time>}
                </small>
              </div>
              {project && <button type="button" aria-label={`Read ${project.title} case study`}
                onClick={() => open({ project: project.slug })}>Case study</button>}
            </li>
          )
        })}
        {!matches.length && <li>No repositories match these filters.</li>}
      </ul>
    </div>
  )
}
