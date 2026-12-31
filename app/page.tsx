import { RealmProvider } from '@/components/realm-provider'
import { Opening } from '@/components/cinematic/opening'
import { Navigation } from '@/components/navigation'
import { Throne } from '@/components/sections/throne'
import { Chronicle } from '@/components/sections/chronicle'
import { Arsenal } from '@/components/sections/arsenal'
import { Creations } from '@/components/sections/creations'
import { Monument } from '@/components/sections/monument'
import { Mind } from '@/components/sections/mind'
import { Gamer } from '@/components/sections/gamer'
import { Portal } from '@/components/sections/portal'
import { Overlays } from '@/components/overlays'
import { getPortfolio } from '@/data/portfolio'

export const revalidate = 21600

export default async function Page() {
  const { profile, chapters, domains, projects, repoCount } = await getPortfolio()
  const employer = { '@type': 'Organization', name: profile.organization, url: profile.employerUrl }
  const venture = { '@type': 'Organization', name: profile.venture, url: profile.company }
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'Person', name: profile.title, alternateName: profile.alias,
      jobTitle: profile.role, description: profile.bio, worksFor: employer,
      sameAs: [profile.github, profile.linkedin], affiliation: venture,
      knowsAbout: domains.map(({ title }) => title),
    }, employer, { ...venture, founder: { '@type': 'Person', name: profile.title } }],
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <RealmProvider>
        <Opening alias={profile.alias} />
        <a href="#throne" className="skip-link">Skip to main content</a>
        <Navigation />
        <main>
          <Throne profile={profile} />
          <Chronicle chapters={chapters} projects={projects} />
          <Arsenal domains={domains} projects={projects} />
          <Creations projects={projects} />
          <Monument profile={profile} repoCount={repoCount} />
          <Mind profile={profile} />
          <Gamer profile={profile} />
          <Portal profile={profile} />
        </main>
        <Overlays profile={profile} projects={projects} />
      </RealmProvider>
    </>
  )
}
