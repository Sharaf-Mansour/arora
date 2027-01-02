import { expect, test } from 'bun:test'
import { runInNewContext } from 'node:vm'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { openingScript } from '../components/cinematic/opening-script'
import { Navigation, RealmLinks } from '../components/navigation'
import { RealmProvider } from '../components/realm-provider'
import { realms } from '../data/realms'

const expected = realms.flatMap(({ id }) =>
  id === 'game-records' ? ['#game-records', '#steam-replay'] : ['#' + id])

function readLinks(component, selector) {
  const html = renderToStaticMarkup(createElement(RealmProvider, null, component))
  const links = []
  const current = []
  new HTMLRewriter().on(selector, {
    element(link) {
      const href = link.getAttribute('href')
      links.push(href)
      if (link.getAttribute('aria-current') === 'location') current.push(href)
    },
  }).transform(html)
  return { links, current }
}

test('the desktop header and side rail expose every section and both Steam views in order', () => {
  for (const name of ['Primary', 'All realms']) {
    const nav = readLinks(createElement(Navigation), `nav[aria-label="${name}"] a`)
    expect(nav.links).toEqual(expected)
    expect(nav.current).toEqual(['#throne'])
  }
})

test('the numbered menu highlights exactly the selected link, including Steam Replay', () => {
  for (const href of expected) {
    const menu = createElement(RealmLinks, { current: href.slice(1), numbered: true })
    expect(readLinks(menu, 'a')).toEqual({ links: expected, current: [href] })
  }
})

function loadDocument(hash, reduced = false, pathname = '/') {
  const dataset = {}
  let release
  runInNewContext(openingScript, {
    document: { documentElement: { dataset }, cookie: 'arora_seen=1' },
    location: { hash, pathname },
    matchMedia: query => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }),
    performance: { now: () => 42 },
    setTimeout: callback => { release = callback },
  })
  return { dataset, release }
}

test('every homepage load plays the intro, even on a bookmarked section with a previous visit cookie', () => {
  for (const hash of ['', ...expected]) {
    expect(loadDocument(hash).dataset.intro).toBe('42')
    expect(loadDocument(hash, true).dataset.intro).toBeUndefined()
  }
})

test('direct links to career, projects and case studies start with the content visible', () => {
  for (const path of ['/career', '/projects', '/projects/arora']) {
    expect(loadDocument('', false, path).dataset.intro).toBeUndefined()
  }
})

test('the fallback clears a stalled intro and leaves a later manual replay alone', () => {
  const stalled = loadDocument('')
  stalled.release()
  expect(stalled.dataset.intro).toBeUndefined()
  const replay = loadDocument('')
  replay.dataset.intro = '850'
  replay.release()
  expect(replay.dataset.intro).toBe('850')
})
