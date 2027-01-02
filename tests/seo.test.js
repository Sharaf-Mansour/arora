import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getPortfolio, projectParams } from '../data/portfolio'
import { absolute, homeMetadata, siteOrigin, studyMetadata } from '../lib/seo'
import { ProfileData, ReadingData } from '../components/structured-data'
import { RealmProvider } from '../components/realm-provider'
import { Creations } from '../components/sections/creations'
import robots from '../app/robots'

const portfolio = await getPortfolio(() => Promise.reject(new Error('offline')))
const { projects, profile, github } = portfolio

test('canonicals use a single HTTPS origin and never adopt a preview hostname', () => {
  const env = { VERCEL_URL: 'branch.example.org', VERCEL_PROJECT_PRODUCTION_URL: 'prod.example.org' }
  expect(siteOrigin(env)).toBe('https://prod.example.org')
  expect(siteOrigin({ ...env, SITE_URL: 'https://portfolio.example.org/' })).toBe('https://portfolio.example.org')
  expect(siteOrigin({ VERCEL_URL: env.VERCEL_URL })).toBe('http://localhost:3000')
  expect(() => siteOrigin({ VERCEL_ENV: 'production' })).toThrow()
  for (const SITE_URL of ['http://invalid.test', 'https://user:pw@example.org', 'example.org/x', 'example.org?q=1', 'example.org#top']) {
    expect(() => siteOrigin({ SITE_URL })).toThrow()
  }
  expect(robots().sitemap).toBe(absolute('/sitemap.xml'))
})

test('every published study has a distinct title, description, canonical and illustrated preview', () => {
  const home = homeMetadata(profile)
  expect(home.title).toContain(profile.title)
  expect(home.title).toContain(profile.alias)
  expect(home.openGraph.url).toBe(absolute('/'))
  const pages = projects.map(project => studyMetadata(profile, project))
  for (const field of ['title', 'description']) {
    expect(new Set(pages.map(page => page[field])).size).toBe(projects.length)
  }
  for (const [index, page] of pages.entries()) {
    const { path, title } = projects[index]
    expect(page.title).toContain(title)
    expect(page.alternates.canonical).toBe(absolute(path))
    expect(page.openGraph.url).toBe(page.alternates.canonical)
    expect(page.openGraph.images[0].url).toBe(absolute(path + '/share-image'))
    expect(page.twitter.images).toEqual(page.openGraph.images)
  }
})

test('the server-rendered carousel links every case study even before interaction', () => {
  const html = renderToStaticMarkup(createElement(RealmProvider, null, createElement(Creations, { projects, github })))
  const links = []
  new HTMLRewriter().on('a[href^="/projects/"]', {
    element(link) { links.push(link.getAttribute('href')) },
  }).transform(html)
  expect(links).toEqual(projects.map(project => project.path))
  expect(links.sort()).toEqual(projectParams().map(({ slug }) => '/projects/' + slug).sort())
  expect(html).toContain('href="/projects"')
})

function graph(component, props) {
  const html = renderToStaticMarkup(createElement(component, props))
  const contents = html.match(/^<script type="application\/ld\+json">(.*)<\/script>$/)[1]
  expect(contents).not.toContain('<')
  return JSON.parse(contents)['@graph']
}

test('profile, software, breadcrumbs and case studies agree on authorship and public sources', () => {
  const [site, page, ...sources] = graph(ProfileData, { portfolio, companyAccount: 'example' })
  expect(site['@type']).toBe('WebSite')
  expect(page['@type']).toBe('ProfilePage')
  expect(page.mainEntity.name).toBe(profile.title)
  expect(page.mainEntity.sameAs).toContain(profile.github)
  expect(sources.map(s => s.codeRepository)).toEqual(projects.map(p => p.repositoryUrl))
  const project = { ...projects[0], overview: '</script><script>Test</script>' }
  const crumbs = [{ name: 'Home', path: '/' }, { name: project.title, path: project.path }]
  const [trail, studyPage] = graph(ReadingData, { profile, project, crumbs })
  const article = studyPage.mainEntity
  expect(studyPage.breadcrumb['@id']).toBe(trail['@id'])
  expect(trail.itemListElement.at(-1).item).toBe(studyPage.url)
  expect(article.mainEntityOfPage).toBe(studyPage.url)
  expect(article.description).toBe(project.overview)
  expect(article.author['@id']).toBe(page.mainEntity['@id'])
  expect(article.about['@id']).toBe(sources[0]['@id'])
})
