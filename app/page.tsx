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
import { companyProfile, fetchCompanyProfile } from '@/data/procare'
import savedCompany from '@/data/procare.json'
import { CompanyActivity } from '@/components/sections/company-activity'
import { library, replays } from '@/data/gaming'
import { GameRecords } from '@/components/sections/game-records'
import { Channel } from '@/components/sections/channel'

// Cache the complete page, while each generation reads a fresh GitHub inventory.
export const dynamic = 'force-static'
export const revalidate = 21600

export default async function Page() {
  const [{ profile, chapters, domains, projects, github, snapshot }, company] = await Promise.all([
    getPortfolio(), fetchCompanyProfile().catch(() => companyProfile.parse(savedCompany)),
  ])
  const employer = { '@type': 'Organization', name: profile.organization, url: profile.employerUrl,
    sameAs: [`https://github.com/${company.github.owner}`] }
  const venture = { '@type': 'Organization', name: profile.venture, url: profile.company }
  const partner = { '@type': 'Organization', name: profile.partner, url: profile.partnerUrl }
  const person = { '@type': 'Person', name: profile.title }
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'Person', name: profile.title, alternateName: profile.alias,
      jobTitle: profile.role, description: profile.bio, worksFor: employer,
      sameAs: [profile.github, profile.linkedin, profile.steam.url, profile.youtube.url], affiliation: [venture, partner],
      knowsAbout: domains.map(({ title }) => title),
    }, employer, { ...venture, founder: person }, { ...partner, founder: person },
    ...projects.map(project => ({
      '@type': 'SoftwareSourceCode', name: project.title, codeRepository: project.repositoryUrl,
      description: project.overview, author: person,
    }))],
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
          <Creations projects={projects} github={github} />
          <Monument profile={profile} github={github} snapshot={snapshot} />
          <CompanyActivity company={company} role={profile.role} url={profile.employerUrl} />
          <Mind profile={profile} />
          <Gamer profile={profile} />
          <GameRecords library={library} replays={replays} steam={profile.steam} />
          <Channel channel={profile.youtube} projects={projects} />
          <Portal profile={profile} />
        </main>
        <Overlays profile={profile} projects={projects} github={github} games={library.games} replays={replays} />
      </RealmProvider>
    </>
  )
}
