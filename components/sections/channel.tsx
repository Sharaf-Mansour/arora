'use client'

import Image from 'next/image'
import { ArrowUpRight, Play } from 'lucide-react'
import type { Profile } from '@/data/portfolio'

export function Channel({ channel }: { channel: Profile['youtube'] }) {
  return (
    <article id="youtube" className="channel" tabIndex={-1} aria-labelledby="channel-title">
      <div className="activity-heading">
        <div>
          <p className="eyebrow">Selected videos</p>
          <h3 id="channel-title">On YouTube</h3>
        </div>
        <div className="channel-profile">
          <a className="script-link" href={channel.url} target="_blank" rel="noopener noreferrer">
            {channel.url.split('/').at(-1)} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <p>{channel.subscribers.toLocaleString('en-US')} subscribers · {channel.videos.toLocaleString('en-US')} videos</p>
          <small>As of <time dateTime={channel.asOf}>{new Date(channel.asOf).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'medium' })}</time></small>
        </div>
      </div>
      <ul className="channel-films">
        {channel.featured.map(video => <li key={video.id}>
          <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer">
            <div className="channel-preview">
              <Image src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} width={480} height={360}
                unoptimized alt="" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true }} />
              <i aria-hidden="true"><Play size={18} fill="currentColor" /></i>
              <span>{video.duration}</span>
            </div>
            <p className="micro">{video.category}</p>
            <h4 className="font-serif">{video.title} <ArrowUpRight size={17} aria-hidden="true" /></h4>
          </a>
        </li>)}
      </ul>
    </article>
  )
}
