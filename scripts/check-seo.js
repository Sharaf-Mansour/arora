// Crawl the HTML as delivered, without executing page JavaScript.
import assert from 'node:assert/strict'
import { DOMParser } from '@xmldom/xmldom'
import { origin as expected } from '../lib/seo'

const base = new URL(process.argv[2] || 'http://localhost:3000').origin
const read = async (path, status = 200) => {
  const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, status, path + ' returned ' + response.status)
  if (status === 200) assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex/i, path)
  return response
}

const robots = await (await read('/robots.txt')).text()
assert(robots.includes('Sitemap: ' + expected + '/sitemap.xml'), 'Unexpected sitemap origin in robots.txt')
assert(!/^Disallow:\s*\/\s*$/im.test(robots), 'Site blocked in robots.txt')
const sitemap = await (await read('/sitemap.xml')).text()
const xml = new DOMParser().parseFromString(sitemap, 'application/xml')
const paths = new Set()
for (const node of Array.from(xml.getElementsByTagName('loc'))) {
  const url = new URL(node.textContent)
  assert.equal(url.href, expected + url.pathname, 'Unexpected sitemap URL ' + url.href)
  assert(!paths.has(url.pathname), 'Duplicate sitemap entry ' + url.pathname)
  paths.add(url.pathname)
}
for (const path of ['/', '/projects', '/career']) assert(paths.has(path), 'Missing ' + path)

const titles = new Set(), descriptions = new Set(), images = new Set(), links = new Map()
const icon = await read('/icon')
assert.match(icon.headers.get('content-type') || '', /^image\/png/)
const png = new DataView(await icon.arrayBuffer())
assert.equal(png.getUint32(16), png.getUint32(20), 'Favicon must be square')
for (const path of paths) {
  const html = await (await read(path)).text()
  const meta = {}, outgoing = new Set()
  let title = '', json = '', heading = '', headingCount = 0
  new HTMLRewriter()
    .on('head title', { text(t) { title += t.text } })
    .on('head meta', { element(e) { meta[e.getAttribute('name') || e.getAttribute('property')] = e.getAttribute('content') } })
    .on('head link[rel="canonical"]', { element(e) { assert(!meta.canonical); meta.canonical = e.getAttribute('href') } })
    .on('head link[rel="icon"]', { element(e) { meta.icon = e.getAttribute('href') } })
    .on('main h1', { element() { headingCount++ }, text(t) { heading += t.text } })
    .on('script[type="application/ld+json"]', { text(t) { json += t.text } })
    .on('a[href]', { element(e) {
      const target = new URL(e.getAttribute('href'), expected + path)
      if (target.origin === expected) outgoing.add(target.pathname)
    } })
    .transform(html)

  assert.equal(headingCount, 1, path + ' must have one primary heading')
  assert.equal(new URL(meta.icon, expected).pathname, '/icon')
  assert(title && !titles.has(title), 'Missing or duplicate title on ' + path)
  assert(meta.description && !descriptions.has(meta.description), 'Missing or duplicate description on ' + path)
  titles.add(title)
  descriptions.add(meta.description)
  assert.doesNotMatch(meta.robots || '', /noindex/i, path)
  assert.equal(new URL(meta.canonical).href, expected + path)
  assert.equal(meta['og:url'], meta.canonical)
  assert.equal(meta['og:image'], meta['twitter:image'])
  assert(meta['og:image:alt'] && meta['twitter:image:alt'], path)
  const image = new URL(meta['og:image'])
  assert.equal(image.origin, expected)
  const graph = JSON.parse(json)['@graph']
  const page = graph.find(item => item.url === expected + path && item['@type'].endsWith('Page'))
  assert(page, 'Missing structured page identity on ' + path)
  const author = path === '/' ? page.mainEntity : page.author
  assert.equal(author['@id'], expected + '/#person', path)
  assert.equal(author.name, 'Sharaf Mansour', path)
  assert.equal(author.alternateName, 'Lord Arora', path)
  if (path === '/') {
    for (const name of [author.name, author.alternateName]) {
      assert(title.includes(name), 'Missing ' + name + ' in homepage title')
      assert(heading.includes(name), 'Missing ' + name + ' in homepage heading')
    }
  }
  if (path.startsWith('/projects/')) {
    assert(graph.some(item => item.mainEntity?.about?.codeRepository), 'Missing source code reference on ' + path)
    assert(!images.has(image.pathname), 'Repeated case study card on ' + path)
  }
  images.add(image.pathname)
  links.set(path, outgoing)
  for (const target of outgoing) assert(paths.has(target), 'Unlisted internal link from ' + path + ' to ' + target)
}

const reachable = new Set(['/'])
for (const path of reachable) for (const target of links.get(path)) reachable.add(target)
assert.deepEqual(reachable, paths, 'Unreachable sitemap pages')
for (const image of images) {
  const response = await read(image)
  assert.match(response.headers.get('content-type') || '', /^image\/(png|jpeg)/, image)
  const bytes = await response.arrayBuffer()
  assert(bytes.byteLength > 0 && bytes.byteLength < 5_000_000, image)
}
const missing = await read('/projects/nonexistent-case-study', 404)
assert.match(await missing.text(), /name="robots" content="noindex"/)
console.log('Verified ' + paths.size + ' reachable pages, ' + images.size + ' social images, robots.txt, sitemap.xml and a noindex 404.')
