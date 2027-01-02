import type { Portfolio, Profile, Project } from '@/data/portfolio'
import { absolute, displayName } from '@/lib/seo'

const personId = absolute('/#person')
const siteId = absolute('/#website')

function person(p: Profile) {
  return { '@type': 'Person', '@id': personId, name: p.title, alternateName: p.alias, url: absolute('/') }
}

function software(p: Project) {
  return {
    '@type': 'SoftwareSourceCode', '@id': absolute(p.path + '#source'), url: absolute(p.path),
    name: p.title, description: p.overview, codeRepository: p.repositoryUrl, author: { '@id': personId },
    programmingLanguage: p.stack.filter(tool => ['C#', 'TypeScript', 'JavaScript', 'Python', 'GLSL'].includes(tool)),
  }
}

function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function ProfileData({ portfolio, companyAccount }: { portfolio: Portfolio; companyAccount: string }) {
  const { profile: p, projects, domains } = portfolio
  const founder = { '@id': personId }
  return <JsonLd graph={[
    { '@type': 'WebSite', '@id': siteId, name: p.alias, alternateName: [p.title, 'Arora'], url: absolute('/'), creator: founder },
    {
      '@type': 'ProfilePage', url: absolute('/'), name: displayName(p), isPartOf: { '@id': siteId },
      hasPart: projects.map(project => ({ '@id': absolute(project.path + '#source') })),
      mainEntity: {
        ...person(p), jobTitle: p.role, description: p.bio,
        sameAs: [p.github, p.linkedin, p.steam.url, p.youtube.url],
        worksFor: { '@type': 'Organization', name: p.organization, url: p.employerUrl, sameAs: ['https://github.com/' + companyAccount] },
        affiliation: [
          { '@type': 'Organization', name: p.venture, url: p.company, founder },
          { '@type': 'Organization', name: p.partner, url: p.partnerUrl, founder },
        ],
        knowsAbout: domains.map(({ title }) => title),
      },
    },
    ...projects.map(software),
  ]} />
}

export type Crumb = { name: string; path: string }

export function ReadingData({ profile, crumbs, projects, project }: {
  profile: Profile; crumbs: Crumb[]; projects?: Project[]; project?: Project
}) {
  const { path, name } = crumbs[crumbs.length - 1]
  const url = absolute(path)
  const breadcrumb = { '@id': url + '#breadcrumbs' }
  const page = { url, name, breadcrumb, isPartOf: { '@type': 'WebSite', '@id': siteId, url: absolute('/') }, author: person(profile) }
  return <JsonLd graph={[
    {
      '@type': 'BreadcrumbList', ...breadcrumb,
      itemListElement: crumbs.map((item, index) => ({
        '@type': 'ListItem', position: index + 1, name: item.name, item: absolute(item.path),
      })),
    },
    project ? {
      ...page, '@type': 'WebPage', mainEntity: {
        '@type': 'TechArticle', headline: project.title, description: project.overview,
        url, author: person(profile), mainEntityOfPage: url,
        image: absolute(project.path + '/share-image'), about: software(project),
      },
    } : projects ? {
      ...page, '@type': 'CollectionPage', mainEntity: {
        '@type': 'ItemList', itemListElement: projects.map((item, index) => ({
          '@type': 'ListItem', position: index + 1, name: item.title, url: absolute(item.path),
        })),
      },
    } : { ...page, '@type': 'AboutPage', about: { '@id': personId } },
  ]} />
}
