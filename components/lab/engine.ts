import { caustics } from '@/shaders/laboratory'
import { shaderPass } from '@/lib/shader-pass'
import { randomSequence } from '@/lib/random'

export type Pointer = { x: number; y: number; held: boolean }
export type Frame = { t: number; dt: number; pointer: Pointer; a: number; b: number }
export type Engine = { draw: (frame: Frame) => void; dispose?: () => void }
type Dot = [number, number]
const tau = 2 * Math.PI
const { sin, cos, hypot, abs } = Math
const bone = '#e8e3dc', flame = '#ff3b24', gold = '#b89b72', black = '#09090b'

function orbiters(seed: number, gravity: boolean) {
  const random = randomSequence(seed)
  const particles = Array.from({ length: gravity ? 540 : 2000 }, () => {
    const r = .07 + random()*.37
    const theta = random()*tau
    const speed = Math.sqrt(.021/r)
    return {
      x: .5+r*cos(theta), y: .5+r*sin(theta), vx: -speed*sin(theta), vy: speed*cos(theta),
      r: random(), life: gravity ? Infinity : .5 + random() * 3,
    }
  })
  return (ctx: CanvasRenderingContext2D, { dt, pointer, a, b }: Frame, w: number, h: number) => {
    const size = Math.min(w,h)
    const horizontal = (w-size)/2
    const vertical = (h-size)/2
    const targetX = (pointer.x*w-horizontal)/size
    const targetY = (pointer.y*h-vertical)/size
    ctx.fillStyle = black
    ctx.globalAlpha = dt === 0 ? 1 : .24
    ctx.fillRect(0,0,w,h)
    ctx.globalAlpha = 1
    ctx.translate(horizontal,vertical)
    ctx.globalCompositeOperation = 'lighter'
    const field = gravity ? [[.5,.5,a*.0042],[targetX,targetY,b*(pointer.held ? .014 : .003)]] : [[targetX,targetY,a*(pointer.held ? -.06 : .044)]]
    const count = gravity ? particles.length : b
    const decay = Math.exp(-1.7 * dt)
    for (let i=0; i<count; i++) {
      const p = particles[i]
      for (const [x,y,strength] of field) {
        const dx=x-p.x, dy=y-p.y
        const distanceSq = dx*dx + dy*dy
        const force = strength / Math.pow(distanceSq + (gravity ? .00095 : .006), 1.5)
        p.vx += force*dx*dt
        p.vy += force*dy*dt
        if (!gravity && !pointer.held && distanceSq < .0014) p.life = 0
      }
      if (!gravity) {
        p.life -= dt
        p.vx *= decay
        p.vy *= decay
      }
      p.x += p.vx*dt
      p.y += p.vy*dt
      if (p.life <= 0 || hypot(p.x-.5,p.y-.5)>1.1) {
        const phase = random()*tau
        const radius = gravity ? .46 : .26 + random()*.23
        const velocity = gravity ? .2 : .17 + random()*.23
        p.x = .5 + radius*cos(phase); p.y = .5 + radius*sin(phase)
        p.vx = -velocity*sin(phase); p.vy = velocity*cos(phase)
        if (!gravity) p.life = 1.6 + random()*2.4
      }
      ctx.globalAlpha = .36+p.r*.63
      ctx.fillStyle = p.r>.91 ? bone : p.r>.62 ? gold : flame
      ctx.fillRect(p.x*size,p.y*size,p.r*2+.7,p.r*2+.7)
    }
    ctx.strokeStyle = gold
    ctx.globalAlpha = .7
    for (const [x,y,force] of field) {
      ctx.beginPath()
      ctx.arc(x*size,y*size,Math.max(4,Math.sqrt(abs(force))*62),0,tau)
      ctx.stroke()
    }
  }
}

function spiral(seed: number) {
  const rand = randomSequence(seed)
  const stars = Array.from({ length: 5200 }, () => {
    const r = rand()**1.35
    return { r, spread: (rand()+rand()-1)*(.35+.26*r), size: rand(), depth: (rand()-.5)*.1 }
  })
  return (ctx: CanvasRenderingContext2D, { t, a, b, pointer }: Frame, w: number, h: number) => {
    const scale = Math.min(w,h)*.46
    const pitch = .18 + pointer.y * 1.22
    ctx.translate(w/2,h/2)
    ctx.rotate((pointer.x-.5)*1.4)
    ctx.globalCompositeOperation='lighter'
    stars.forEach(({ r,spread,size,depth },i) => {
      const angle = i%a/a*tau + b*r - t*(.19 + .12*(1-r)) + spread
      const x = r*cos(angle)*scale
      const y = (r*sin(angle)*cos(pitch) + depth*sin(pitch))*scale
      ctx.fillStyle = r<.19 ? bone : size>.6 ? gold : flame
      ctx.globalAlpha = Math.min(1,.33+size*.58-r*.24)
      ctx.fillRect(x,y,size*1.6+.4,size*1.6+.4)
    })
  }
}

function contours(ctx: CanvasRenderingContext2D, { t, a, b, pointer }: Frame, w: number, h: number) {
  ctx.translate(w*pointer.x,h*pointer.y)
  for (let i=0;i<68;i++) {
    ctx.beginPath()
    ctx.strokeStyle = i%5 === 0 ? gold : flame
    ctx.globalAlpha = .3+.2*cos(i+t)
    for(let j=0;j<=128;j++) {
      const angle=tau*j/128
      const r = (i*4.7+6) * (1+sin(Math.round(b)*angle+t+i*.14)*.089*a)
      ctx.lineTo(cos(angle)*r,sin(angle)*r)
    }
    ctx.stroke()
  }
}

const services = [
  'Client · Sends a request to the public entry point.',
  'Router · Assigns each request to the next API replica.',
  'API · A replica handles the request and queries storage.',
  'Data · Shared storage receives queries from all replicas.',
]

function architecture(inspect: (note: string) => void) {
  let selected = -1
  return (ctx: CanvasRenderingContext2D, { t, a, b, pointer }: Frame, w: number, h: number) => {
    const columns: Dot[][] = [ [[.1*w,h/2]], [[.345*w,h/2]], Array.from({length:a},(_,i)=>[.625*w,h*(i+1)/(a+1)]), [[.9*w,h/2]] ]
    const names = ['Client', 'Router', 'API', 'Data']
    const radius = Math.min(w*.083, h/(a+1)*.43, 31)
    let selectedNow = selected
    ctx.lineWidth=1
    ctx.strokeStyle=gold
    ctx.globalAlpha=.48
    for(let c=1;c<columns.length;c++) {
      for(const [x1,y1] of columns[c-1]) for(const [x2,y2] of columns[c]) {
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke()
      }
    }
    ctx.globalAlpha=1
    for(let n=Math.floor(t*b); n>=Math.max(0,(t-2)*b); n--) {
      const pos=(t-n/b)*1.5, part=Math.min(2,Math.floor(pos)), f=pos-part
      const [x,y]=columns[part][part===2 ? n%a : 0]
      const [x2,y2]=columns[part+1][part===1 ? n%a : 0]
      ctx.fillStyle = n%2 ? flame : bone
      ctx.beginPath(); ctx.arc(x+(x2-x)*f,y+(y2-y)*f,3,0,tau); ctx.fill()
    }
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='14px sans-serif'
    columns.forEach((column,c)=>column.forEach(([x,y]) => {
      if(hypot(x-pointer.x*w,y-pointer.y*h)<radius+18) selectedNow=c
      ctx.fillStyle=black; ctx.strokeStyle=selected===c ? flame : gold
      ctx.beginPath(); ctx.arc(x,y,radius,0,tau); ctx.fill(); ctx.stroke()
      ctx.fillStyle=bone; ctx.fillText(names[c],x,y)
    }))
    if (selected !== selectedNow) { selected=selectedNow; inspect(services[selected]) }
  }
}

function neuralNet(seed: number) {
  return (ctx: CanvasRenderingContext2D, { t, pointer, a, b }: Frame, w: number, h: number) => {
    const nodes = [4,a,Math.max(3,a-1),3]
    let previous = [pointer.x*2-1,pointer.y*2-1,sin(t),cos(t)]
    const point = (layer: number,index: number): Dot => [w*(.1+layer*.8/3),h*(index+1)/(nodes[layer]+1)]
    for (let layer=0;layer<nodes.length;layer++) {
      const outputs: number[] = []
      for(let i=0;i<nodes[layer];i++) {
        const [x,y]=point(layer,i)
        let signal=0
        if (layer===0) signal=previous[i]
        else {
          previous.forEach((v,j) => {
            const weight=sin((seed+layer*711+i*23+j*17)**2*.082)
            const [px,py]=point(layer-1,j)
            const strength = v*weight
            signal += strength
            ctx.strokeStyle = strength > 0 ? flame : gold
            ctx.globalAlpha = .1 + abs(strength)*.67
            ctx.lineWidth=1+abs(strength)
            ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(x,y); ctx.stroke()
          })
          signal=Math.tanh(signal*b)
        }
        outputs.push(signal)
        ctx.globalAlpha=1; ctx.fillStyle=black; ctx.strokeStyle=signal>0 ? flame : gold
        ctx.beginPath(); ctx.arc(x,y,9,0,tau); ctx.fill(); ctx.stroke()
        ctx.fillStyle=signal>0 ? flame : bone
        ctx.beginPath(); ctx.arc(x,y,1+abs(signal)*6,0,tau); ctx.fill()
      }
      previous=outputs
    }
  }
}

export function createEngine(canvas: HTMLCanvasElement, mode: number, seed: number, ratio: number, webgl: boolean, inspect: (note: string) => void): Engine {
  if (mode === 2 && webgl) {
    const pass = shaderPass(canvas, caustics)
    if (pass) return {
      draw: ({ t,a,b,pointer }) => pass.render(t+seed*.27,[a,b,pointer.x,pointer.y]),
      dispose: pass.dispose,
    }
    throw new Error('Shader initialization failed')
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const draw = mode === 1 ? spiral(seed) : mode === 2 ? contours : mode === 3 ? architecture(inspect) : mode === 4 ? neuralNet(seed) : orbiters(seed,mode===5)
  return {
    draw: (frame) => {
      const w=canvas.width/ratio, h=canvas.height/ratio
      ctx.save()
      ctx.scale(ratio,ratio)
      if(mode!==0 && mode!==5) ctx.clearRect(0,0,w,h)
      draw(ctx, mode === 2 ? { ...frame, t: frame.t + seed * .27 } : frame, w, h)
      ctx.restore()
    },
  }
}
