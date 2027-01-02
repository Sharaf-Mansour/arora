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
import { OverlayLoader } from '@/components/overlay-loader'
import './home.css'
import { getProfile } from '@/data/portfolio'
import { loadPortfolio } from '@/lib/portfolio-pages'
import { homeMetadata } from '@/lib/seo'
import { ProfileData } from '@/components/structured-data'
import { companyProfile, fetchCompanyProfile } from '@/data/procare'
import savedCompany from '@/data/procare.json'
import { CompanyActivity } from '@/components/sections/company-activity'
import { library, replays } from '@/data/gaming'
import { GameRecords } from '@/components/sections/game-records'
import { Channel } from '@/components/sections/channel'

// Cache the complete page, while each generation reads a fresh GitHub inventory.
export const dynamic = 'force-static'
export const revalidate = 21600

export async function generateMetadata() {
  return homeMetadata(await getProfile())
}

export default async function Page() {
  const [portfolio, company] = await Promise.all([
    loadPortfolio(), fetchCompanyProfile().catch(() => companyProfile.parse(savedCompany)),
  ])
  const { profile, chapters, domains, github, snapshot } = portfolio
  // Keep long-form content on the server and out of the interactive gallery payload.
  const projects = portfolio.projects.map(({ example, topic, description, ...card }) => card)
  return (
    <>
      <ProfileData portfolio={portfolio} companyAccount={company.github.owner} />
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
        <OverlayLoader profile={profile} projects={projects} github={github} games={library.games} replays={replays} />
      </RealmProvider>
    </>
  )
}
