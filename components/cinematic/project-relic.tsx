'use client'

import { useEffect, useRef } from 'react'
import type { Project } from '@/data/portfolio'
import { useRealm } from '@/components/realm-provider'
import { useVisible } from '@/hooks/use-visible'
import { graphics } from '@/data/realms'
import { relicRenderer } from '@/lib/relics'

export function ProjectRelic({ form, expanded = false }: { form: Project['form']; expanded?: boolean }) {
  const { animate, detail, panel, abyss } = useRealm()
  const canvas = useRef<HTMLCanvasElement>(null)
  const visible = useVisible(canvas, '50px')
  const running = visible && (!panel || expanded)
  useEffect(() => {
    if (!running) return
    const surface = canvas.current!
    const renderer = relicRenderer(surface, form, abyss)
    let frame = 0, target = 0, x = 0, last = 0
    function point(event: PointerEvent) {
      const bounds = surface.getBoundingClientRect()
      target = (event.clientX-bounds.left)/bounds.width-.5
    }
    function leave() { target = 0 }
    function resize() {
      surface.width = surface.height = Math.max(1, Math.round(surface.clientWidth * Math.min(devicePixelRatio, Math.max(1, graphics[detail].dpr))))
      renderer(0, 0)
    }
    function draw(now: number) {
      if (now - last > (detail === 'Low' ? 48 : 30)) {
        x += (target - x)*.1
        renderer(now*.001, x)
        last = now
      }
      frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    if (animate) {
      frame = requestAnimationFrame(draw)
      surface.addEventListener('pointermove', point)
      surface.addEventListener('pointerleave', leave)
    }
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      surface.removeEventListener('pointermove', point)
      surface.removeEventListener('pointerleave', leave)
    }
  }, [running, animate, detail, form, abyss])
  return <canvas className="project-relic" aria-hidden="true" ref={canvas} width={400} height={400} />
}
