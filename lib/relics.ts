import type { Project } from '@/data/portfolio'
import { randomSequence } from './random'

type Point = [number, number, number]
type Thread = { vertices: Point[]; ink: number; opacity: number; width: number }
const tau = Math.PI * 2
const { sin, cos, PI } = Math

function geometry(form: Project['form']) {
  const lines: Thread[] = []
  const rand = randomSequence(126)
  function line(vertices: Point[], ink = 0, opacity = .75, width = 1) { lines.push({ vertices, ink, opacity, width }) }
  function trace(points: number, fn: (u: number) => Point, ink?: number, opacity?: number, width?: number) {
    line(Array.from({ length: points + 1 }, (_, i) => fn(i / points)), ink, opacity, width)
  }
  function hoop(radius: number, z: number, ink: number, opacity = .6, tilt = 0) {
    trace(96, u => [cos(u*tau)*radius, sin(u*tau)*radius*cos(tilt), z+sin(u*tau)*radius*sin(tilt)], ink, opacity)
  }
  function box(x: number, y: number, z: number, w: number, h: number, ink: number) {
    for (const s of [-1,1]) {
      const l = x-w/2, r = x+w/2, a = z+s*w/2
      line([[l,y,a],[l,y-h,a],[r,y-h,a],[r,y,a],[l,y,a]], ink, .67)
      for (const b of [y,y-h]) line([[x+s*w/2,b,z+w/2],[x+s*w/2,b,z-w/2]],ink,.55)
    }
  }
  switch (form) {
    case 'beam':
      for (let i = 0; i < 28; i++) {
        const z = (i-14)*5
        hoop(90+sin(i*.65)*12, z, i%8 ? 0 : 1, .57)
        hoop(64, z, 2, .22)
      }
      for (let i=0; i<36; i++) {
        const a = i*tau/36
        line([[cos(a)*69,sin(a)*69,-70],[0,0,0],[cos(a)*69,sin(a)*69,70]], 0,.38)
      }
      line([[0,0,-154],[0,0,154]],1,1,3)
      break
    case 'shield':
      for (let i=0; i<21; i++) {
        const z = 48 - i*5
        const size = .95-i*.012
        const shield: Point[] = [[0,-117,z],[99,-76,z],[88,27,z],[60,79,z],[0,129,z+18],[-60,79,z],[-88,27,z],[-99,-76,z],[0,-117,z]]
        line(shield.map(([x,y,a]) => [x*size,y*size,a]),i%5 ? 2 : 1,.64,i ? 1 : 2)
      }
      for (let i=0; i<17; i++) {
        const d = i*4
        line([[0,-81+d,61],[61-d,-30,67],[0,78-d,85],[-61+d,-30,67],[0,-81+d,61]],0,.64)
      }
      break
    case 'wave':
      for (let i=0;i<57;i++) {
        const a = i*.038
        trace(144, u => {
          const theta=tau*u, r = 88 + sin(3*theta+a*2)*18 + 14*cos(theta*7-a)
          return [r*cos(theta),r*sin(theta),cos(4*theta+a)*52]
        },i%10 ? 0 : 1,.47)
      }
      break
    case 'citadel':
      for (let i = -2; i<=2; i++) for (let j = -2; j<=2; j++) {
        const h = (3.2-Math.hypot(i,j))*47 + rand()*48
        box(i*37, 68, j*37, 27,h, i===j ? 0 : 2)
        if (h > 80) box(i*37, 68-h, j*37, 9,26,1)
      }
      for (let i=0;i<9;i++) hoop(135-i*9,0,i%3 ? 2 : 0,.6,1.4+i*.09)
      break
    case 'cube':
      for (let x=-1;x<2;x++) for(let y=-1; y<2; y++) for(let z=-1; z<2; z++) {
        box(x*53, y*53+20, z*53, 42, 42, (x+y+z)%2 === 0 ? 0 : 1)
      }
      break
    case 'folio':
      for (let j=0;j<17;j++) {
        const z=(j-8)*5, a=j*.045
        trace(4,u=>{
          const p=[[-82,-99],[74,-99],[74,99],[-82,99],[-82,-99]][Math.round(4*u)]
          return [p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a),z]
        }, j%4 ? 2 : 0,.62)
      }
      for(let j=0;j<15;j++) line([[-55,-74+j*10,60],[rand()*48+10,-74+j*10,60]],1,.65)
      break
    case 'orbit':
      for(let j=0;j<22;j++) hoop(94+20*sin(j*.7),0,j%2, .58, j*PI/22)
      for(let j=0;j<15;j++) hoop(48,0,2,.6,j*PI/15)
      break
    case 'seal':
      for(let j=0;j<40;j++) trace(144,u=>{
        const a = u*tau, r = 79 + 23*cos(9*a+j*.05) - j*.7
        return [cos(a)*r,sin(a)*r,12*sin(9*a)]
      },j%5 ? 2 : 1,.68)
      for(let j=0;j<11;j++) hoop(109+j*1.5,0, j%3 ? 0 : 1)
      break
    case 'helix':
      for(let i=0;i<100;i++) {
        const a=i*.12, y=(i-50)*2.48
        const x=64*cos(a), z=64*sin(a)
        line([[x,y,z],[-x,y,-z]],i%10 ? 0 : 1,.55)
      }
      for (let j=0; j<16;j++) trace(100,u=>{
        const a = u*12 + (j%2)*PI, r = 60+j*.9
        return [r*cos(a),(u-.5)*248,r*sin(a)]
      },j%3 ? 2 : 1,.85)
      break
  }
  return lines
}

export function relicRenderer(canvas: HTMLCanvasElement, form: Project['form'], abyss: boolean) {
  const ctx = canvas.getContext('2d')!
  const lines = geometry(form)
  const rand = randomSequence(732)
  const dust = Array.from({ length: 340 }, () => [rand()*410 - 205, rand()*410 - 205, rand()])
  const palette = abyss ? ['#ff3b24','#e8e3dc','#b11226'] : ['#ff3b24','#e8e3dc','#b89b72']
  const spin = ['shield','seal','folio','wave'].includes(form) ? .39 : 1
  return (time: number, cursor: number) => {
    const scale = canvas.width/400
    const angle = .4 + (spin===1 ? time*.26 : spin*sin(time*.8)) + cursor*.5
    const pitch = form === 'citadel' ? -.38 : form === 'helix' ? .25 : -.27 + .19*cos(time*.36)
    const ca=cos(angle), sa=sin(angle), cp=cos(pitch), sp=sin(pitch)
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
    ctx.clearRect(-201,-201,402,402)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.translate(0,4*sin(time))
    if(form==='helix') ctx.rotate(.34)
    ctx.fillStyle=palette[2]
    for (const [x,y,s] of dust) {
      ctx.globalAlpha=(.56+sin(x+time)*.4)*s
      ctx.fillRect(x,y+sin(x+time)*5,1.6*s,1.6*s)
    }
    for(const thread of lines) {
      ctx.beginPath()
      let z = 0
      for(let j=0;j<thread.vertices.length;j++) {
        const [x,y,d]=thread.vertices[j]
        const rx=x*ca-d*sa, rz=x*sa+d*ca
        const ry=y*cp-rz*sp
        z=rz*cp+y*sp
        const q = 490/(515-z)
        if (!j) ctx.moveTo(rx*q,ry*q)
        else ctx.lineTo(rx*q,ry*q)
      }
      ctx.globalAlpha = Math.min(1,thread.opacity * (.7+z/370))
      ctx.strokeStyle=palette[thread.ink]
      ctx.lineWidth=thread.width*(abyss ? 1.28 : 1)
      ctx.stroke()
    }
    ctx.restore()
  }
}
