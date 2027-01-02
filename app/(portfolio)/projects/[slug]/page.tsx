import { ArrowUpRight } from 'lucide-react'
import { projectParams, type Project } from '@/data/portfolio'
import { loadStudy } from '@/lib/portfolio-pages'
import { studyMetadata } from '@/lib/seo'
import { ProjectList, ReadingHeader } from '@/components/reading'
import { ReadingData } from '@/components/structured-data'

export const dynamic = 'force-static'
export const dynamicParams = false
export const revalidate = 21600
export const generateStaticParams = projectParams

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { project, profile } = await loadStudy((await params).slug)
  return studyMetadata(profile, project)
}

function relatedStudies(current: Project, projects: Project[]) {
  function relevance(other: Project) {
    if (other.repositoryUrl === current.link || other.link === current.repositoryUrl) return 100
    if (current.outcome.includes(other.repository) || other.outcome.includes(current.repository)) return 75
    if (other.stack.includes(current.title) || current.stack.includes(other.title)) return 50
    return current.stack.filter(tool => other.stack.includes(tool)).length
  }
  return projects.filter(p => p.slug !== current.slug && relevance(p) > 0)
    .sort((a, b) => relevance(b) - relevance(a)).slice(0, 2)
}

export default async function Study({ params }: Props) {
  const { profile, projects, project } = await loadStudy((await params).slug)
  const crumbs = [
    { name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' },
    { name: project.title, path: project.path },
  ]
  const related = relatedStudies(project, projects)
  const artwork = project.form === 'wave' ? 'theatre' : project.form === 'citadel' ? 'throne' : 'observatory'
  return (
    <>
      <ReadingData profile={profile} crumbs={crumbs} project={project} />
      <article>
        <ReadingHeader crumbs={crumbs} title={project.title} artwork={`/realms/${artwork}.webp`}>
          <p>{project.overview}</p>
          <a className="script-link" href="/career" rel="author">By {profile.title}</a>
        </ReadingHeader>
        <div className="study-body">
          <aside>
            <p className="eyebrow">{project.archived && 'Archived · '}{project.phase}</p>
            <h2 className="font-serif">{project.topic}</h2>
            <ul className="tools">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <a className="script-link" href={project.repositoryUrl}>Source on GitHub <ArrowUpRight size={17} aria-hidden="true" /></a>
            {project.link && <a className="script-link" href={project.link}>{project.linkTitle ?? 'Project website'} <ArrowUpRight size={17} aria-hidden="true" /></a>}
          </aside>
          <div className="study-copy">
            <h2 className="font-serif">The problem</h2>
            <p>{project.problem}</p>
            <h2 className="font-serif">Technical approach</h2>
            <p>{project.approach}</p>
            <section>
              <h3>{project.example.heading}</h3>
              <p>{project.example.body}</p>
            </section>
            <h2 className="font-serif">Result</h2>
            <p>{project.outcome}</p>
          </div>
        </div>
      </article>
      {related.length > 0 && <section aria-label="Related projects">
        <h2 className="reading-heading font-serif">Related projects</h2>
        <ProjectList projects={related} heading="h3" />
      </section>}
      <a href="/projects" className="script-link reading-back">All case studies <ArrowUpRight size={17} aria-hidden="true" /></a>
    </>
  )
}
