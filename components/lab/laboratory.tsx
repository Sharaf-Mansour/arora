'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { FlaskConical, Pause, Play, RotateCcw, Shuffle } from 'lucide-react'
import { createEngine } from './engine'
import { useRealm } from '@/components/realm-provider'
import { useVisible } from '@/hooks/use-visible'
import { graphics } from '@/data/realms'
import { experiments } from '@/data/experiments'
import { DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const clamp = (x: number) => Math.max(0, Math.min(1,x))

function Experiment({ mode }: { mode: number }) {
  const { detail, animate, webgl } = useRealm()
  const { name, hint, controls } = experiments[mode]
  const [params, changeParams] = useState(controls.map((control) => control[4]))
  const [playing, setPlaying] = useState(animate)
  const [generation, setGeneration] = useState({ seed: 1 })
  const [fallback, setFallback] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [note, setNote] = useState('')
  const container = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const metrics = useRef<HTMLSpanElement>(null)
  const settings = useRef(params)
  const pointer = useRef({ x: mode === 5 ? .72 : .5, y: .5, held: false })
  const redraw = useRef<() => void>(() => {})
  const running = useRef(playing)
  const visible = useVisible(container)
  useEffect(() => { settings.current = params; redraw.current() }, [params])
  useEffect(() => { running.current = playing && visible; redraw.current() }, [playing, visible])

  useEffect(() => {
    const canvas = surface.current
    const panel = metrics.current
    if (!canvas || !panel) return
    const dpr = Math.min(devicePixelRatio, Math.max(1, graphics[detail].dpr))
    let engine: ReturnType<typeof createEngine>
    try {
      engine = createEngine(canvas, mode, generation.seed, dpr, webgl && !fallback, setNote)
    } catch {
      if (mode === 2 && webgl && !fallback) setFallback(true)
      else setUnavailable(true)
      return
    }
    let time = 0, previous = 0, frame = 0, tally = 0, sum = 0
    const draw = (now: number) => {
      const elapsed = previous && running.current ? (now-previous)/1000 : 0
      const dt = Math.min(.033, Math.max(0, elapsed))
      previous=now
      time += dt
      engine.draw({ t:time, dt, pointer:pointer.current, a:settings.current[0], b:settings.current[1] })
      if (!running.current) {
        panel.textContent = 'Paused'
        previous = tally = sum = 0
        return
      }
      if (!elapsed) panel.textContent = 'Measuring…'
      else { tally++; sum += elapsed }
      if (sum >= .55) {
        panel.textContent = `${Math.round(tally/sum)} FPS  ·  ${(1000*sum/tally).toFixed(1)} ms/frame`
        sum=0; tally=0
      }
      frame=requestAnimationFrame(draw)
    }
    const refresh = () => {
      cancelAnimationFrame(frame)
      if (running.current) frame = requestAnimationFrame(draw)
      else draw(performance.now())
    }
    const resize = new ResizeObserver(() => {
      canvas.width = Math.max(1,Math.round(canvas.clientWidth*dpr))
      canvas.height = Math.max(1,Math.round(canvas.clientHeight*dpr))
      refresh()
    })
    resize.observe(canvas)
    redraw.current = refresh
    const onLost = () => setFallback(true)
    canvas.addEventListener('webglcontextlost', onLost)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      resize.disconnect(); cancelAnimationFrame(frame); engine.dispose?.()
      redraw.current = () => {}
    }
  }, [mode, generation, detail, fallback, webgl])

  function position(event: PointerEvent<HTMLCanvasElement>) {
    const frame = event.currentTarget.getBoundingClientRect()
    pointer.current = { x:clamp((event.clientX-frame.left)/frame.width), y:clamp((event.clientY-frame.top)/frame.height), held: event.buttons > 0 }
    if (!playing) redraw.current()
  }
  function release() { pointer.current.held = false; if (!playing) redraw.current() }
  function steer(event: KeyboardEvent<HTMLCanvasElement>) {
    const p=pointer.current
    if (event.key==='ArrowUp') p.y=clamp(p.y-.05)
    else if (event.key==='ArrowDown') p.y=clamp(p.y+.05)
    else if (event.key==='ArrowLeft') p.x=clamp(p.x-.05)
    else if (event.key==='ArrowRight') p.x=clamp(p.x+.05)
    else if (event.key===' ') p.held=true
    else return
    event.preventDefault()
    if (!playing) redraw.current()
  }
  function reset() {
    changeParams(controls.map((control) => control[4]))
    pointer.current = { x:mode===5 ? .72 : .5,y:.5,held:false }
    setNote('')
    setGeneration({ seed: 1 })
    setUnavailable(false)
  }
  const isFallback = mode===2 && (fallback || !webgl)
  return (
    <div className="experiment">
      <div className="simulation" ref={container}>
        {unavailable && <p role="status">Canvas rendering is unavailable. Use Reset to try again.</p>}
        <canvas ref={surface} hidden={unavailable} key={String(isFallback)} tabIndex={0} aria-label={`${name} interactive visualization. Use arrow keys to move.${mode === 0 || mode === 5 ? ' Hold space to change the force.' : ''}`}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); position(event) }}
          onPointerMove={position} onKeyDown={steer} onKeyUp={release} onBlur={release} onPointerCancel={release} onPointerUp={release} />
        <span className="fps font-mono" ref={metrics} />
      </div>
      <div className="parameters">
        <h3 className="font-serif">{name}</h3>
        <p>{isFallback ? 'WebGL unavailable. Move to explore the 2D contour field.' : note || hint}</p>
        {controls.map(([label,min,max,step],i) => (
          <div className="parameter" key={label}>
            <p><span>{label}</span><output>{params[i]}</output></p>
            <Slider aria-label={label} min={min} max={max} step={step} value={[params[i]]}
              onValueChange={(value) => {
                const next = typeof value === 'number' ? value : value[0]
                changeParams((old) => old.map((v,j)=> i===j ? next : v))
              }} />
          </div>
        ))}
        <div className="simulation-buttons">
          <button type="button" disabled={unavailable} onClick={()=>setPlaying(!playing)}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'Pause' : 'Play'}</button>
          <button type="button" onClick={reset}><RotateCcw size={16} />Reset</button>
          {mode!==3 && <button type="button" disabled={unavailable} aria-label="Regenerate" title="Regenerate" onClick={()=>setGeneration(({ seed }) => ({ seed: seed + 1 }))}><Shuffle size={17} /></button>}
        </div>
      </div>
    </div>
  )
}

export default function Laboratory() {
  const [mode, setMode] = useState(0)
  return (
    <div className="laboratory">
      <div className="dialog-heading"><FlaskConical size={23} aria-hidden="true" /><DialogTitle>The Laboratory</DialogTitle></div>
      <DialogDescription>Live experiments. Drag the scene or focus it and use the arrow keys.</DialogDescription>
      <ToggleGroup aria-label="Experiment" value={[String(mode)]} onValueChange={(items) => { if (items.length) setMode(Number(items[0])) }}>
        {experiments.map(({ name }, i) => <ToggleGroupItem key={name} value={String(i)}>{name}</ToggleGroupItem>)}
      </ToggleGroup>
      <Experiment mode={mode} key={mode} />
    </div>
  )
}
