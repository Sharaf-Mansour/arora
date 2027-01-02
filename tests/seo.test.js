import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getPortfolio, projectParams } from '../data/portfolio'
import { absolute, homeMetadata, origin, studyMetadata } from '../lib/seo'
import { generateMetadata as careerMetadata } from '../app/(portfolio)/career/page'
import { generateMetadata as projectsMetadata } from '../app/(portfolio)/projects/page'
import { ProfileData, ReadingData } from '../components/structured-data'
import { RealmProvider } from '../components/realm-provider'
import { Creations } from '../components/sections/creations'
import robots from '../app/robots'

const portfolio = await getPortfolio(() => Promise.reject(new Error('offline')))
const { projects, profile, github } = portfolio

test('public pages associate Sharaf Mansour and Lord Arora with the canonical domain', async () => {
  expect(origin).toBe('https://lord.inovext.co.uk')
  expect(robots().sitemap).toBe('https://lord.inovext.co.uk/sitemap.xml')
  const home = homeMetadata(profile)
  const pages = [home, await careerMetadata(), await projectsMetadata()]
  for (const [index, path] of ['/', '/career', '/projects'].entries()) {
    const page = pages[index]
    expect(page.alternates.canonical).toBe(origin + path)
    expect(page.openGraph.url).toBe(page.alternates.canonical)
    expect(page.openGraph.siteName).toBe('Lord Arora')
    expect(page.title).toContain('Sharaf Mansour (Lord Arora)')
    expect(page.twitter.title).toBe(page.title)
  }
  expect(home.description).toContain('Sharaf Mansour, also known as Lord Arora')
  expect(home.openGraph.images[0].url).toBe('https://lord.inovext.co.uk/opengraph-image.jpg')
})

test('previews stay out of search results and reference the public portfolio', () => {
  const previous = process.env.VERCEL_ENV
  try {
    process.env.VERCEL_ENV = 'preview'
    for (const page of [homeMetadata(profile), studyMetadata(profile, projects[0])]) {
      expect(page.robots).toEqual({ index: false, follow: false })
      expect(new URL(page.alternates.canonical).origin).toBe('https://lord.inovext.co.uk')
    }
  } finally {
    if (previous === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = previous
  }
})

test('every published study has a distinct title, description, canonical and illustrated preview', () => {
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
  expect(site.name).toBe('Lord Arora')
  expect(site.alternateName).toContain('Sharaf Mansour')
  expect(site.creator['@id']).toBe(page.mainEntity['@id'])
  expect(page.name).toBe('Sharaf Mansour (Lord Arora)')
  expect(page.mainEntity['@id']).toBe('https://lord.inovext.co.uk/#person')
  expect(page.mainEntity.name).toBe('Sharaf Mansour')
  expect(page.mainEntity.alternateName).toBe('Lord Arora')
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
