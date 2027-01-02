import { getProfile } from '@/data/portfolio'
import { loadPortfolio } from '@/lib/portfolio-pages'
import { displayName, pageMetadata } from '@/lib/seo'
import { ProjectList, ReadingHeader } from '@/components/reading'
import { ReadingData } from '@/components/structured-data'

export const dynamic = 'force-static'
export const revalidate = 21600

export async function generateMetadata() {
  const p = await getProfile()
  return pageMetadata(p, '/projects', `Software Projects | ${displayName(p)}`,
    `Explore ${p.title}’s .NET libraries, Blazor apps, Svelte tools and AI experiments. Read the design decisions and follow each project to its source on GitHub.`)
}

export default async function Projects() {
  const { profile, projects } = await loadPortfolio()
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]
  return (
    <>
      <ReadingData profile={profile} crumbs={crumbs} projects={projects} />
      <ReadingHeader crumbs={crumbs} title="Software projects" artwork="/realms/observatory.webp">
        <p>From .NET libraries to offline web apps, these are the problems I set out to solve, the tools I chose and what I learned along the way.</p>
        <a className="script-link" href="/career">By {profile.title}</a>
      </ReadingHeader>
      <ProjectList projects={projects} />
      {!projects.length && <p>Find my public projects on <a className="script-link" href={profile.github}>GitHub</a>.</p>}
    </>
  )
}
