import { ArrowUpRight } from 'lucide-react'
import { getProfile } from '@/data/portfolio'
import { loadPortfolio } from '@/lib/portfolio-pages'
import { displayName, pageMetadata } from '@/lib/seo'
import { ReadingHeader } from '@/components/reading'
import { ReadingData } from '@/components/structured-data'

export const dynamic = 'force-static'
export const revalidate = 21600

export async function generateMetadata() {
  const p = await getProfile()
  return pageMetadata(p, '/career', `${displayName(p)} | Career & Education`,
    `Follow ${p.title}’s career from software architecture and Microsoft to technology leadership at ${p.organization}, ${p.venture} and ${p.partner}.`)
}

export default async function Career() {
  const { profile, chapters, projects } = await loadPortfolio()
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Career', path: '/career' }]
  return (
    <>
      <ReadingData profile={profile} crumbs={crumbs} />
      <ReadingHeader crumbs={crumbs} title={profile.title} artwork="/realms/frontier.webp">
        <p>I also go by {profile.alias}. {profile.bio}</p>
        <a className="script-link" href="/projects">Software projects <ArrowUpRight size={17} aria-hidden="true" /></a>
      </ReadingHeader>
      <h2 className="reading-heading font-serif">Career and education</h2>
      {chapters.toReversed().map(chapter => {
        const project = projects.find(p => p.slug === chapter.project)
        return (
          <article className="career-entry" key={chapter.order}>
            <p className="eyebrow">{chapter.period}</p>
            <div>
              <h3 className="font-serif">{chapter.organization}</h3>
              <p className="career-role">{chapter.role}</p>
              <p>{chapter.summary}</p>
              <p>{chapter.record}</p>
              <ul className="chapter-links">
                {[...chapter.links, ...(chapter.recordLinks ?? [])].map(link => (
                  <li key={link.href}>
                    <a className="script-link" href={link.href}>{link.label} <ArrowUpRight size={16} aria-hidden="true" /></a>
                    {link.description && <span>{link.description}</span>}
                  </li>
                ))}
                {project && <li><a className="script-link" href={project.path}>{project.title} case study <ArrowUpRight size={16} aria-hidden="true" /></a></li>}
              </ul>
            </div>
          </article>
        )
      })}
    </>
  )
}
