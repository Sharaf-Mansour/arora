'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { graphics, type Detail } from '@/data/realms'
import type { Scene } from '@/components/cinematic/scene-art'
import { randomSequence } from '@/lib/random'
import { particleFragment, particleVertex } from '@/shaders/throne'
import { Resolution } from './resolution'
import { Nucleus, Hourglass, Projector } from './instruments'

interface Props {
  scene: Scene
  focus: number
  detail: Detail
  active: boolean
  abyss: boolean
  onFailure: () => void
}

function Embers({ count, abyss, active }: Pick<Props, 'abyss' | 'active'> & { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null!)
  const { positions, seeds, uniforms } = useMemo(() => {
    const rand = randomSequence(91)
    const positions = Float32Array.from({ length: count * 3 }, (_, i) => (rand() - .5) * (i % 3 === 2 ? 290 : 756))
    const seeds = Float32Array.from({ length: count * 3 }, () => rand())
    const uniforms = { uTime: { value: 0 }, uDpr: { value: 1 }, uAbyss: { value: 0 } }
    return { positions, seeds, uniforms }
  }, [count])
  useFrame(({ gl }, delta) => {
    const u = material.current.uniforms
    if (active) u.uTime.value += Math.min(delta, .06)
    u.uDpr.value = gl.getPixelRatio() * .92
    u.uAbyss.value = Number(abyss)
  })
  return (
    <points scale={.00545} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 3]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={particleVertex} fragmentShader={particleFragment}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Display({ scene, focus, active, abyss, detail }: Omit<Props, 'onFailure'>) {
  const root = useRef<THREE.Group>(null!)
  const pointer = useRef(new THREE.Vector2())
  const { gl } = useThree()
  const time = useRef(0)
  useEffect(() => {
    if (!active) return
    function track(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const rect = gl.domElement.getBoundingClientRect()
      pointer.current.set(
        THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width - .5, -1, 1),
        THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height - .5, -1, 1),
      )
    }
    window.addEventListener('pointermove', track, { passive: true })
    return () => window.removeEventListener('pointermove', track)
  }, [gl, active])
  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(.06, delta)
    time.current += dt
    const t = time.current
    const { rotation, position } = root.current
    rotation.x = THREE.MathUtils.damp(rotation.x, pointer.current.y * .18, 4, dt)
    rotation.y = THREE.MathUtils.damp(rotation.y, pointer.current.x * .32 + Math.sin(t * .43) * .19, 4, dt)
    position.y = .052 * Math.sin(t * 1.25)
  })
  const Model = { observatory: Nucleus, arena: Hourglass, theatre: Projector }[scene]
  return (
    <>
      <hemisphereLight args={['#ffe8cc', '#752528', 1.1]} />
      <directionalLight position={[3, 5, 3]} color="#ffecd2" intensity={3.7} />
      <directionalLight position={[-4, 2, -3]} color={abyss ? '#ff1730' : '#ff7237'} intensity={5.5} />
      <directionalLight position={[-3, -2, 2]} color={abyss ? '#e52724' : '#ecab73'} intensity={1.25} />
      <group ref={root} position-x={scene === 'theatre' ? 1.65 : 0}>
        <Model active={active} focus={focus} />
      </group>
      <Embers count={Math.round(graphics[detail].embers * .24)} abyss={abyss} active={active} />
    </>
  )
}

export default function Mechanism(props: Props) {
  const dpr = graphics[props.detail].dpr
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 29, near: .2, far: 20 }}
      dpr={dpr} frameloop={props.active ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <Resolution ceiling={dpr} onFailure={props.onFailure} />
      <Display {...props} />
    </Canvas>
  )
}
