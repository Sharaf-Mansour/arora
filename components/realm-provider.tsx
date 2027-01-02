'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { destinations, type Destination, type Detail, type Quality } from '@/data/realms'
import type { ActivityTarget } from '@/lib/activity-search'
import { useDirector } from '@/hooks/use-director'
import { Soundscape, type Cue } from '@/lib/soundscape'

type Panel = 'menu' | 'settings' | 'terminal' | 'laboratory' | 'repositories' | { project: string } | null
interface RealmState {
  panel: Panel
  open: (panel: Panel) => void
  panelClosed: () => void
  go: (destination: Destination | ActivityTarget, immediate?: boolean) => void
  selection: ActivityTarget | null
  steamReplay: boolean
  quality: Quality
  detail: Detail
  setQuality: (quality: Quality) => void
  webgl: boolean
  loseGraphics: () => void
  animate: boolean
  setMotion: (enabled: boolean) => void
  sound: boolean
  toggleSound: () => void
  cue: (type: Cue) => void
  abyss: boolean
  transform: (abyss: boolean) => void
  replay: () => void
}

const RealmContext = createContext<RealmState | null>(null)
export function useRealm() {
  const value = useContext(RealmContext)
  if (!value) throw new Error('RealmProvider is required')
  return value
}

const sequence = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

export function RealmProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null)
  const afterClose = useRef<(() => void) | null>(null)
  const [selection, setSelection] = useState<ActivityTarget | null>(null)
  const [steamReplay, setSteamReplay] = useState(false)
  const [quality, setQuality] = useState<Quality>('Auto')
  const [device, setDevice] = useState<Detail>('Medium')
  const [webgl, setWebgl] = useState(false)
  const [motion, setMotion] = useState<boolean>()
  const animate = motion ?? false
  const [abyss, setAbyss] = useState(false)
  const [sound, setSound] = useState(false)
  const [notice, setNotice] = useState('')
  const audio = useRef<Soundscape | null>(null)
  const timeout = useRef<number>(0)
  const scroller = useDirector(animate)

  // Both Steam views share a section. Preserve the chosen
  // view while scrolling elsewhere, including when using browser history.
  const syncSteam = useCallback((hash: string) => {
    if (hash === '#game-records') setSteamReplay(false)
    if (hash === '#steam-replay') setSteamReplay(true)
  }, [])
  useEffect(() => {
    const sync = () => syncSteam(location.hash)
    sync()
    // A reload may restore a stale pixel offset, for example if the previous
    // Steam view changed the height above YouTube. Align the bookmarked section
    // behind the opening, leaving normal scrolling and history alone afterward.
    const intro = document.documentElement.dataset.intro
    const bookmark = intro && destinations.find(({ id }) => location.hash === '#' + id)
    const frame = bookmark && requestAnimationFrame(() => {
      if (document.documentElement.dataset.intro === intro && location.hash === '#' + bookmark.id) {
        document.getElementById(bookmark.id)?.scrollIntoView({ behavior: 'instant' })
      }
    })
    window.addEventListener('hashchange', sync)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', sync)
    }
  }, [syncSteam])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotion(!preference.matches)
    preference.addEventListener('change', sync)
    sync()
    const cores = navigator.hardwareConcurrency || 4
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8
    const mobile = window.matchMedia('(pointer: coarse)').matches
    setDevice(memory <= 2 || cores <= 2 ? 'Low' : mobile || cores < 8 || memory < 6 ? 'Medium' : 'High')
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      if (gl) {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        setWebgl(true)
      }
    } catch { setWebgl(false) }
    return () => {
      preference.removeEventListener('change', sync)
      clearTimeout(timeout.current)
      audio.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (motion != null) document.documentElement.dataset.motion = motion ? 'full' : 'reduced'
  }, [motion])
  useEffect(() => { document.documentElement.toggleAttribute('data-abyss', abyss) }, [abyss])

  const showNotice = useCallback((text: string) => {
    clearTimeout(timeout.current)
    setNotice(text)
    timeout.current = window.setTimeout(() => setNotice(''), 2600)
  }, [])
  const cue = useCallback((type: Cue) => audio.current?.play(type), [])
  const toggleSound = useCallback(async () => {
    if (audio.current) {
      audio.current.dispose()
      audio.current = null
      setSound(false)
      return
    }
    try {
      const ambient = new Soundscape()
      audio.current = ambient
      await ambient.enable()
      if (ambient === audio.current) setSound(true)
    } catch {
      audio.current?.dispose()
      audio.current = null
      showNotice('Audio is unavailable in this browser.')
    }
  }, [showNotice])

  const open = useCallback((next: Panel) => {
    if (next) {
      afterClose.current = null
      cue(typeof next === 'object' || next === 'laboratory' ? 'portal' : 'key')
    }
    setPanel(next)
  }, [cue])
  const panelClosed = useCallback(() => {
    if (!afterClose.current) return
    // When motion is reduced, Base UI can finish the exit before the
    // document's scroll lock has been released. Measure in the next layout.
    requestAnimationFrame(() => {
      const jump = afterClose.current
      afterClose.current = null
      if (!jump) return
      if (document.body.style.overflowY === 'hidden' || document.documentElement.style.overflowY === 'hidden') {
        requestAnimationFrame(jump)
      } else jump()
    })
  }, [])
  const go = useCallback((destination: Destination | ActivityTarget, immediate = false) => {
    const id = typeof destination === 'string' ? destination : destination.id
    const target = document.getElementById(id)
    if (!target) return
    setSelection(typeof destination === 'string' ? null : destination)
    syncSteam(`#${id}`)
    cue('portal')
    const jump = () => {
      if (location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
      const section = target.closest('section') ?? target
      // A result can be well below the section heading, especially on phones.
      const detail = typeof destination === 'string' ? null : document.getElementById(
        destination.id === 'youtube' ? 'selected-video' : destination.id === 'steam-replay'
          ? 'replay-' + destination.year : 'steam-app-' + destination.appId)
      const focus = detail ?? section
      const point = detail && section.offsetHeight > innerHeight + 24 ? detail : target
      focus.focus({ preventScroll: true })
      if (scroller.current) {
        scroller.current.resize()
        scroller.current.scrollTo(point, { immediate, duration: 1.25, force: true })
      } else point.scrollIntoView({ behavior: 'instant' })
    }
    // A modal can change the available width while it locks scrolling.
    // Resolve the selected row only after the layout and focus trap settle.
    if (panel) {
      afterClose.current = jump
      setPanel(null)
    } else requestAnimationFrame(jump)
  }, [cue, panel, scroller, syncSteam])
  const transform = useCallback((next: boolean) => {
    setPanel(null)
    setAbyss(next)
    cue('awaken')
    showNotice(next ? 'The Abyss' : 'The Throne')
  }, [cue, showNotice])
  const replay = useCallback(() => {
    setMotion(true)
    go('throne', true)
    requestAnimationFrame(() => window.dispatchEvent(new Event('arora:replay')))
  }, [go])
  const loseGraphics = useCallback(() => setWebgl(false), [])

  useEffect(() => {
    let keys: string[] = []
    function handle(event: KeyboardEvent) {
      if (event.isComposing || event.keyCode === 229 || event.repeat) return
      const key = event.key.toLowerCase()
      if ((event.ctrlKey || event.metaKey) && key === 'k') {
        event.preventDefault()
        open(panel === 'terminal' ? null : 'terminal')
        return
      }
      if (event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable]'))) return
      keys = [...keys, key].slice(-sequence.length)
      if (keys.join(' ') === sequence.join(' ')) {
        keys = []
        transform(!abyss)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [open, panel, transform, abyss])

  return (
    <RealmContext.Provider value={{
      panel, open, panelClosed, go, selection, steamReplay, quality, setQuality, detail: quality === 'Auto' ? device : quality,
      animate, setMotion, webgl, loseGraphics, sound, toggleSound, cue, abyss, transform, replay,
    }}>
      <MotionConfig reducedMotion={motion == null ? 'user' : animate ? 'never' : 'always'}>
        {children}
        <div role="status" aria-live="polite" className="realm-notice font-serif">{notice}</div>
      </MotionConfig>
    </RealmContext.Provider>
  )
}
