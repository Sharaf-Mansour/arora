'use client'

import { useEffect, useState, type ComponentProps } from 'react'
import { ArrowUpRight, Menu, Settings, Terminal } from 'lucide-react'
import { destinations, navigation, ordinal, realms, type Destination, type RealmId } from '@/data/realms'
import { useRealm } from '@/components/realm-provider'

export function RealmLink({ to, ...props }: { to: Destination } & Omit<ComponentProps<'a'>, 'href'>) {
  const { go } = useRealm()
  return (
    <a {...props} href={`#${to}`} onClick={(event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      go(to)
    }} />
  )
}

export function useNavigationPosition() {
  const { steamReplay } = useRealm()
  const [active, setActive] = useState<RealmId>('throne')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const points = realms.map(({ id }) => ({ id, el: document.getElementById(id) }))
    let frame = 0
    function update() {
      frame = 0
      const marker = window.innerHeight * .42
      const position = points.filter(({ el }) => el && el.getBoundingClientRect().top <= marker).pop()
      setActive(position?.id ?? 'throne')
      setScrolled(window.scrollY > 18)
    }
    function queue() { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
    }
  }, [])

  const current: Destination = active === 'game-records' && steamReplay ? 'steam-replay' : active
  return { current, scrolled }
}

export function RealmLinks({ current, numbered = false }: { current: Destination; numbered?: boolean }) {
  return navigation.map(({ chapter, links }) => {
    const [realm, alternate] = links
    const link = (
      <RealmLink key={realm.id} to={realm.id} aria-current={current === realm.id ? 'location' : undefined}>
        {numbered && <span>{ordinal(chapter)}</span>}{realm.name}
        {numbered && !alternate && <ArrowUpRight size={18} aria-hidden="true" />}
      </RealmLink>
    )
    if (!alternate) return link
    return (
      <div className="steam-nav" key={realm.id}>
        {link}
        <span aria-hidden="true">/</span>
        <RealmLink to={alternate.id} aria-label={alternate.title} aria-current={current === alternate.id ? 'location' : undefined}>
          {alternate.name}{numbered && <ArrowUpRight size={18} aria-hidden="true" />}
        </RealmLink>
      </div>
    )
  })
}

export function Navigation() {
  const { open, sound, toggleSound, panel } = useRealm()
  const { current, scrolled } = useNavigationPosition()
  return (
    <>
      <header className="masthead" data-scrolled={scrolled}>
        <RealmLink to="throne" className="brand font-serif" aria-label="Arora — return to the throne">
          <span className="brand-mark" aria-hidden="true" /><span className="brand-name">Arora</span>
        </RealmLink>
        <nav className="main-nav" aria-label="Primary">
          <RealmLinks current={current} />
        </nav>
        <div className="utilities">
          <button type="button" className="sound-switch" onClick={toggleSound} aria-pressed={sound} aria-label={`Sound ${sound ? 'on' : 'off'}`} title="Toggle ambient sound">
            <span className="waveform" aria-hidden="true">{[6, 13, 20, 10, 16, 8, 4].map((h, i) => <i key={h} style={{ height: h, animationDelay: `${-i * .33}s` }} />)}</span>
            <span className="sound-label">Sound {sound ? 'on' : 'off'}</span>
          </button>
          <span className="utility-rule" aria-hidden="true" />
          <button type="button" aria-label="Open ARORA OS terminal" aria-keyshortcuts="Control+k Meta+k" title="ARORA OS (Ctrl / Cmd + K)" onClick={() => open('terminal')}>
            <Terminal aria-hidden="true" size={23} strokeWidth={1.6} />
          </button>
          <button type="button" aria-label="Graphics and sound settings" title="Settings" onClick={() => open('settings')}>
            <Settings aria-hidden="true" size={21} strokeWidth={1.55} />
          </button>
          <button type="button" aria-label="Open navigation" title="All realms and tools" aria-haspopup="dialog"
            aria-expanded={panel === 'menu'} className="menu-toggle" onClick={() => open('menu')}>
            <Menu aria-hidden="true" size={24} strokeWidth={1.5} />
          </button>
        </div>
      </header>
      <nav className="waypoints" aria-label="All realms">
        {destinations.map(({ id, title }) => (
          <RealmLink key={id} to={id} aria-label={title} aria-current={current === id ? 'location' : undefined}>
            <span>{title}</span><i aria-hidden="true" />
          </RealmLink>
        ))}
      </nav>
    </>
  )
}
