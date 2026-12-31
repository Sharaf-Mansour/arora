'use client'

import { useEffect, useRef } from 'react'
import { ChevronsRight } from 'lucide-react'
import { randomSequence, smooth } from '@/lib/random'
import { shaderPass } from '@/lib/shader-pass'
import { awakening } from '@/shaders/awakening'

function sigilDust() {
  const random = randomSequence(81)
  const path = [[2,66],[32,0],[62,66],[45,54],[32,19],[19,54],[2,66],[0,29],[32,51],[64,29],[32,59],[0,29]]
  return Array.from({ length: 2600 }, (_, i) => {
    const j = i % (path.length - 1)
    const f = random()
    const a = random() * Math.PI * 2
    const r = i > 2250 ? .215 : .19
    return {
      x: i > 1680 ? Math.cos(a) * r : ((1-f) * path[j][0] + f * path[j+1][0] - 32) / 210,
      y: i > 1680 ? Math.sin(a) * r : ((1-f) * path[j][1] + f * path[j+1][1] - 34) / 210,
      a, distance: .12 + random() * .95, seed: random(),
    }
  })
}

export function Opening({ alias }: { alias: string }) {
  const dust = useRef<HTMLCanvasElement>(null)
  const lens = useRef<HTMLCanvasElement>(null)
  const skip = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const source = dust.current!
    const output = lens.current!
    const ctx = source.getContext('2d')
    let frame = 0
    let endTimer = 0
    let pass: ReturnType<typeof shaderPass> = null
    let playing = false
    function stop() {
      if (!playing) return
      playing = false
      delete root.dataset.intro
      cancelAnimationFrame(frame)
      clearTimeout(endTimer)
      pass?.dispose()
      pass = null
      source.width = output.width = 1
      try { document.cookie = 'arora_seen=1; Max-Age=2592000; Path=/; SameSite=Lax' } catch { /* No cookies in some embedded browsers. */ }
    }
    function start() {
      if (playing) stop()
      const started = Number(root.dataset.intro ?? performance.now())
      root.dataset.intro = String(started)
      playing = true
      endTimer = window.setTimeout(stop, Math.max(0, 4540 - (performance.now() - started)))
      if (!ctx || performance.now() - started > 3600) return
      const ratio = Math.min(devicePixelRatio, 1400 / innerWidth, 1100 / innerHeight)
      const width = source.width = output.width = Math.floor(innerWidth * ratio)
      const height = source.height = output.height = Math.floor(innerHeight * ratio)
      const size = Math.min(width, height)
      const particles = sigilDust()
      const font = getComputedStyle(root).getPropertyValue('--cinzel')
      pass = shaderPass(output, awakening)
      output.hidden = !pass
      source.style.opacity = pass ? '0' : '1'
      const draw = (now: number) => {
        if (!playing) return
        const t = (now - started) / 1000
        if (t >= 4.5) { stop(); return }
        ctx.fillStyle = '#030303'
        ctx.fillRect(0, 0, width, height)
        ctx.save()
        ctx.translate(width/2, height/2)
        const fly = smooth(1.86, 2.55, t)
        const attraction = smooth(.2, 1.5, t)
        if (!pass) {
          ctx.strokeStyle = '#ff3b24'
          ctx.shadowColor = '#b11226'
          ctx.shadowBlur = 22
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(0, 0, size * (.01 + .22 * attraction + 1.55 * fly ** 3), 0, Math.PI * 2)
          ctx.stroke()
          ctx.shadowBlur = 0
        }
        if (t < 2.74) {
          const zoom = size * (1 + fly ** 3 * 9)
          for (const p of particles) {
            const loose = (1 - attraction) ** 2 * p.distance
            const arc = p.a + t * p.seed
            const x = (p.x + loose * Math.cos(arc)) * zoom
            const y = (p.y + loose * Math.sin(arc)) * zoom
            const s = (.5 + p.seed * 1.8) * (1 + fly * 1.9) * ratio
            ctx.globalAlpha = smooth(p.seed * .7, .98, t) * (.35 + p.seed * .65) * (1 - fly)
            ctx.fillStyle = p.seed > .82 ? '#e8e3dc' : p.seed > .35 ? '#ff3b24' : '#b11226'
            ctx.fillRect(x, y, s, s)
          }
        }
        if (t > 2.46) {
          ctx.globalAlpha = smooth(2.48, 2.88, t)
          ctx.fillStyle = '#e8e3dc'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.font = `550 ${Math.min(width * .104, height * .12)}px ${font}, serif`
          ctx.fillText(alias.toUpperCase(), 0, 0)
        }
        ctx.restore()
        if (pass?.lost()) { output.hidden = true; source.style.opacity = '1' }
        else pass?.render(t, undefined, source)
        frame = requestAnimationFrame(draw)
      }
      frame = requestAnimationFrame(draw)
    }
    if (root.hasAttribute('data-intro')) start()
    const button = skip.current!
    button.addEventListener('click', stop)
    window.addEventListener('arora:replay', start)
    window.addEventListener('keydown', stop)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    return () => {
      clearTimeout(endTimer)
      cancelAnimationFrame(frame)
      pass?.dispose()
      button.removeEventListener('click', stop)
      window.removeEventListener('arora:replay', start)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
    }
  }, [alias])

  return (
    <div className="awakening">
      <canvas ref={dust} aria-hidden="true" />
      <canvas ref={lens} aria-hidden="true" />
      <p className="eyebrow">From the void, I build.</p>
      <button type="button" ref={skip}>Skip intro <ChevronsRight size={18} aria-hidden="true" /></button>
    </div>
  )
}
