'use client'

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, CodeXml, Play, Search } from 'lucide-react'
import type { Profile, Project } from '@/data/portfolio'
import { findVideos, orderVideos, videoOrders, type VideoOrder } from '@/lib/activity-search'
import { ordinal } from '@/data/realms'
import { useRealm } from '@/components/realm-provider'
import { SceneArt } from '@/components/cinematic/scene-art'
import { Poster } from './media-art'
import { RealmHeading } from './realm-heading'

type ChannelData = Profile['youtube']
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

export function Channel({ channel, projects }: { channel: ChannelData; projects: Project[] }) {
  const { cue, open, animate, selection } = useRealm()
  const [archive, setArchive] = useState(false)
  const [order, setOrder] = useState<VideoOrder>('Newest')
  const [query, setQuery] = useState('')
  const [index, select] = useState(0)
  const tray = useRef<HTMLOListElement>(null)
  const screen = useRef<HTMLAnchorElement>(null)
  const { uploads, featured } = channel
  const searching = !!query.trim()
  const collection = useMemo(() => searching || archive
    ? orderVideos(searching ? findVideos(channel, query) : uploads, order)
    : featured, [searching, query, channel, archive, order, uploads, featured])
  const video = collection[index] ?? featured[0]
  const uploadIndex = uploads.findIndex(item => item.id === video.id)
  const views = uploads[uploadIndex]?.views
  const category = featured.find(item => item.id === video.id)?.category ?? 'From the channel'
  const watch = `https://www.youtube.com/watch?v=${video.id}`
  const project = projects.find(item => item.link === watch)

  useLayoutEffect(() => {
    if (selection?.id !== 'youtube') return
    const pick = featured.findIndex(item => item.id === selection.videoId)
    const target = pick === -1 ? uploads.findIndex(item => item.id === selection.videoId) : pick
    if (target === -1) return
    setQuery('')
    setArchive(pick === -1)
    setOrder('Newest')
    select(target)
  }, [selection, featured, uploads])

  useLayoutEffect(() => {
    const list = tray.current
    const row = list?.children[index] as HTMLElement | undefined
    if (!list || !row) return
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop
    if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight
  }, [index, collection])

  function show(item: number, keyboard = false) {
    if (!collection.length) return
    const next = (item + collection.length) % collection.length
    select(next)
    cue('key')
    if (keyboard) {
      tray.current?.children[next]?.querySelector('button')?.focus({ preventScroll: true })
    } else if (screen.current && screen.current.getBoundingClientRect().top < 0 && matchMedia('(max-width: 760px)').matches) {
      screen.current.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'instant' })
    }
  }

  function switchCollection(all: boolean) {
    if (!searching && archive === all) return
    setQuery('')
    setArchive(all)
    select(0)
    if (tray.current) tray.current.scrollTop = 0
    cue('key')
  }

  return (
    <section id="youtube" className="realm channel" tabIndex={-1} aria-labelledby="youtube-title">
      <div className="realm-inner">
        <div className="channel-intro">
          <SceneArt scene="theatre" focus={uploadIndex < 0 ? uploads.length + index : uploadIndex} />
          <RealmHeading id="youtube" caption="The screening room" />
          <div className="channel-profile">
            <a className="script-link" href={channel.url} target="_blank" rel="noopener noreferrer">
              {channel.url.split('/').at(-1)} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <span><b>{channel.subscribers.toLocaleString('en-US')}</b> subscribers</span>
            <span><b>{channel.videos.toLocaleString('en-US')}</b> videos</span>
          </div>
        </div>
        <div className="cinema-layout">
          <div className="screening">
            <a ref={screen} id="selected-video" className="screen" href={watch} target="_blank" rel="noopener noreferrer"
              aria-label={`Watch ${video.title} on YouTube (${video.duration})`}>
              <Poster key={video.id} id={video.id} large />
              <span className="screen-play"><Play size={24} fill="currentColor" aria-hidden="true" /></span>
              <span className="screen-time">{video.duration}</span>
            </a>
            <div className="now-showing" aria-live="polite" aria-atomic="true">
              <p className="micro">{category}{views != null && ` · ${views.toLocaleString('en-US')} ${views === 1 ? 'view' : 'views'}`}</p>
              <h3 className="font-serif">{video.title}</h3>
              <div className="screen-actions">
                <a className="script-link" target="_blank" href={watch} rel="noopener noreferrer">
                  Watch on YouTube <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                {project && (
                  <button type="button" className="script-link" aria-label={`Open ${project.title} project`}
                    aria-haspopup="dialog" onClick={() => open({ project: project.slug })}>
                    <CodeXml size={18} aria-hidden="true" /> Case study
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="playlist">
            <div className="playlist-head">
              <div className="activity-switch" role="group" aria-label="YouTube collections">
                <button type="button" aria-pressed={!searching && !archive} onClick={() => switchCollection(false)}>Featured</button>
                <button type="button" aria-pressed={!searching && archive} onClick={() => switchCollection(true)}>Uploads</button>
              </div>
              <div className="reel-controls">
                <button type="button" aria-label="Previous video" disabled={collection.length < 2} onClick={() => show(index - 1)}><ChevronLeft size={18} /></button>
                <span>{ordinal(collection.length ? index + 1 : 0)} / {ordinal(collection.length)}</span>
                <button type="button" aria-label="Next video" disabled={collection.length < 2} onClick={() => show(index + 1)}><ChevronRight size={18} /></button>
              </div>
            </div>
            <div className="clip-search">
              <label className="library-filter">
                <Search size={16} aria-hidden="true" />
                <input type="search" aria-label="Search YouTube videos" placeholder={archive ? 'Search' : `Search ${uploads.length} uploads`} value={query}
                  onChange={event => { setQuery(event.target.value); select(0) }}
                  onKeyDown={event => {
                    if (event.key !== 'ArrowDown' || event.nativeEvent.isComposing || !collection.length) return
                    event.preventDefault()
                    show(0, true)
                  }} />
              </label>
              {(archive || searching) && <select aria-label="Sort YouTube videos" value={order}
                onChange={event => { setOrder(event.target.value as VideoOrder); select(0); cue('key') }}>
                {videoOrders.map(option => <option key={option}>{option}</option>)}
              </select>}
            </div>
            {searching && <p role="status" className={collection.length ? 'sr-only' : 'library-empty'}>
              {collection.length ? `${collection.length} video${collection.length === 1 ? '' : 's'} found` : 'No matches here. Try another title or browse the full channel.'}
            </p>}
            <ol ref={tray} className="playlist-rows" aria-label={searching ? 'Matching videos' : archive ? 'YouTube uploads' : 'Featured videos'}
              data-lenis-prevent onKeyDown={event => {
                const keys: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: collection.length - 1 }
                if (!Object.hasOwn(keys, event.key) || event.altKey || event.ctrlKey || event.metaKey) return
                event.preventDefault()
                show(keys[event.key], true)
              }}>
              {collection.map((item, i) => (
                <li key={item.id}>
                  <button type="button" aria-pressed={index === i} aria-controls="selected-video" tabIndex={index === i ? 0 : -1}
                    onClick={() => show(i)}>
                    <span className="reel-thumb"><Poster id={item.id} /><small>{item.duration}</small></span>
                    <span>
                      <small className="micro">{'category' in item ? item.category : item.views != null
                        ? `${item.views.toLocaleString('en-US')} ${item.views === 1 ? 'view' : 'views'}` : 'YouTube'}</small>
                      <span className="clip-title">{item.title}</span>
                    </span>
                    {index === i && <Play size={14} fill="currentColor" aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ol>
            <div className="playlist-footer">
              <a className="script-link" href={channel.url + '/videos'} target="_blank" rel="noopener noreferrer">
                All videos <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <small>As of <time dateTime={channel.asOf}>{date.format(new Date(channel.asOf))}</time></small>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
