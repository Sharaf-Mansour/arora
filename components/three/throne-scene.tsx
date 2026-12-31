'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField } from '@react-three/postprocessing'
import * as THREE from 'three'
import { Resolution } from './resolution'
import { graphics, type Detail } from '@/data/realms'
import { randomSequence } from '@/lib/random'
import { particleFragment, particleVertex, surfaceFragment, surfaceVertex } from '@/shaders/throne'

interface SceneProps {
  detail: Detail
  active: boolean
  abyss: boolean
  onReady: (ready: boolean) => void
  onFailure: () => void
}

// The projected facets and rear plate share the same painted coordinates, including the metal bands.
const vertices = [
  0, 247, 0, -71, 0, 0, -30, 8, 38, 0, 50, 77, 43, 1, 39, 71, 5, 0,
  0, -254, 0, -13, -15, 68, 11, -30, 61, 0, 0, -50,
]
const indices = [
  0,1,2, 0,2,3, 0,3,4, 0,4,5, 1,6,2, 2,6,7, 2,7,3, 3,7,8,
  7,6,8, 8,6,4, 3,8,4, 4,6,5, 0,5,9, 5,6,9, 6,1,9, 1,0,9,
]
const positions = new Float32Array(vertices)
const texturePoints = new Float32Array(vertices.flatMap((v, i) => i % 3 === 2 ? [] : [i % 3 === 0 ? (919+v)/1344 : (458+v)/756]))
const fringe = new THREE.Vector2(.00032, .00014)

function Debris({ count, abyss }: { count: number; abyss: boolean }) {
  const instances = useRef<THREE.InstancedMesh>(null!)
  const temp = useMemo(() => new THREE.Object3D(), [])
  const field = useMemo(() => {
    const rand = randomSequence(37)
    return Array.from({ length: count }, () => ({
      phase: rand()*Math.PI*2, radius: 141 + rand()*198, speed: .014 + rand()*.052,
      y: rand()*390-185, size: 1.6+rand()**3*8, spin: rand(),
    }))
  }, [count])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    field.forEach(({ phase, speed, radius, y, size, spin }, index) => {
      const a = phase + t * speed * (abyss ? 2.3 : 1)
      temp.position.set(247+radius*Math.cos(a), 80+y+Math.cos(t*.32+phase)*13, Math.sin(a)*160)
      temp.rotation.set(a*2, spin + t*.27, a*5)
      temp.scale.set(size*.65, size*(1.2 + spin), size*.54)
      temp.updateMatrix()
      instances.current.setMatrixAt(index, temp.matrix)
    })
    instances.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={instances} args={[undefined, undefined, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#252226" flatShading roughness={.41} metalness={.4} />
    </instancedMesh>
  )
}

function Sparks({ count, abyss }: { count: number; abyss: boolean }) {
  const [locations, seeds] = useMemo(() => {
    const rand = randomSequence(12)
    return [
      Float32Array.from({ length: count*3 }, (_, i) => (rand()-.5) * [1344,756,600][i%3]),
      Float32Array.from({ length: count*3 }, () => rand()),
    ]
  }, [count])
  const shader = useRef<THREE.ShaderMaterial>(null!)
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uDpr: { value: 1 }, uAbyss: { value: 0 } }), [])
  useFrame(({ clock, gl }, dt) => {
    // Fiber merges uniform props into its own material, so update the mounted values.
    const live = shader.current?.uniforms
    if (!live) return
    live.uTime.value = clock.elapsedTime
    live.uDpr.value = gl.getPixelRatio()
    live.uAbyss.value = THREE.MathUtils.damp(live.uAbyss.value, Number(abyss), 1.6, dt)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[locations, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 3]} />
      </bufferGeometry>
      <shaderMaterial ref={shader} vertexShader={particleVertex} fragmentShader={particleFragment} uniforms={uniforms}
        transparent blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  )
}

function Orrery({ abyss }: { abyss: boolean }) {
  const outer = useRef<THREE.Group>(null!)
  const inner = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (abyss ? .17 : .042)
    outer.current.rotation.z = t
    inner.current.rotation.z = -t * 1.5
  })
  return (
    <group position={[247, 92, -85]} rotation={[.19, .21, .23]}>
      {[outer, inner].map((ref, i) => (
        <group key={i} ref={ref} scale={i ? .925 : 1}>
          {Array.from({ length: 8 }, (_, j) => (
            <mesh key={j}>
              <ringGeometry args={[216, i ? 216.65 : 216.9, 36, 1, j*Math.PI/4, j%2 === 0 ? .49 : .22]} />
              <meshBasicMaterial color={i ? '#ff3b24' : '#b89b72'} transparent opacity={i ? .46 : .39} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function World({ detail, abyss, onReady, active }: SceneProps) {
  const art = useTexture('/realms/throne.webp')
  const viewport = useThree((s) => s.viewport)
  const sky = useRef<THREE.ShaderMaterial>(null!)
  const crystal = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null!)
  const view = useRef<THREE.Group>(null!)
  const illumination = useRef<THREE.PointLight>(null!)
  const pointer = useMemo(() => new THREE.Vector2(), [])
  const world = useMemo(() => {
    art.colorSpace = THREE.SRGBColorSpace
    return { uArt: { value: art }, uTime: { value: 0 }, uAbyss: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uCrystal: { value: 0 } }
  }, [art])
  const stone = useMemo(() => ({ ...world, uCrystal: { value: 1 } }), [world])
  const settings = graphics[detail]
  useEffect(() => { onReady(true); return () => onReady(false) }, [onReady])
  useEffect(() => {
    if (!active) return
    function move(ev: PointerEvent) { pointer.set(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [pointer, active])
  useFrame(({ camera, clock }, dt) => {
    const t = clock.elapsedTime
    const scroll = Math.min(1, Math.max(0, window.scrollY / window.innerHeight))
    const skyUniforms = sky.current?.uniforms
    const crystalUniforms = crystal.current?.material?.uniforms
    if (!skyUniforms || !crystalUniforms) return
    const cursor = world.uPointer.value.lerp(pointer, 1-Math.exp(-dt*3))
    const power = THREE.MathUtils.damp(skyUniforms.uAbyss.value, Number(abyss), 2, dt)
    skyUniforms.uTime.value = crystalUniforms.uTime.value = t
    skyUniforms.uAbyss.value = crystalUniforms.uAbyss.value = power
    camera.position.x = cursor.x * 14
    camera.position.y = cursor.y * 9 + scroll * 12
    camera.lookAt(0,0,0)
    view.current.scale.setScalar(1.022 + scroll*.11)
    view.current.position.y = -scroll * 29
    crystal.current.position.y = 80 + Math.sin(t*.62) * 3.78 * (1+power)
    crystal.current.rotation.y = Math.sin(t*.39) * (.016 + power*.04) + cursor.x*.042
    crystal.current.rotation.x = cursor.y * .017
    crystal.current.scale.x = 1.01 + Math.sin(t*1.3) * .045*power
    illumination.current.position.set(247 + cursor.x * 152, 80 + cursor.y * 90, 102)
    illumination.current.intensity = 170000 + Math.sin(t*1.6)*30000
  })

  return (
    <group scale={[viewport.width/1344, viewport.height/756, 1]}>
      <group ref={view}>
        <mesh position-z={-370}>
          <planeGeometry args={[1344,756]} />
          <shaderMaterial ref={sky} uniforms={world} vertexShader={surfaceVertex} fragmentShader={surfaceFragment} />
        </mesh>
        <mesh ref={crystal} position={[247,80,0]}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions,3]} />
            <bufferAttribute attach="attributes-uv" args={[texturePoints,2]} />
            <bufferAttribute attach="index" args={[new Uint16Array(indices),1]} />
          </bufferGeometry>
          <shaderMaterial side={THREE.DoubleSide} uniforms={stone} vertexShader={surfaceVertex} fragmentShader={surfaceFragment} />
        </mesh>
        <ambientLight intensity={.67} />
        <directionalLight color="#e8e3dc" intensity={1.3} position={[0,240,-100]} />
        <pointLight ref={illumination} color="#ff3b24" decay={2} />
        <Orrery abyss={abyss} />
        <Debris count={settings.debris} abyss={abyss} />
        <Sparks count={settings.embers} abyss={abyss} />
      </group>
    </group>
  )
}

export default function ThroneScene(props: SceneProps) {
  const { detail, active, onFailure } = props
  const settings = graphics[detail]
  return (
    <Canvas orthographic flat frameloop={active ? 'always' : 'never'} dpr={Math.min(devicePixelRatio, settings.dpr)}
      camera={{ position: [0,0,1000], near: .1, far: 2100, zoom: 1 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}>
      <Resolution ceiling={settings.dpr} onFailure={onFailure} />
      <Suspense fallback={null}>
        <World {...props} />
        {settings.bloom && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={.32} luminanceThreshold={.75} luminanceSmoothing={.2} mipmapBlur levels={4} />
            <ChromaticAberration offset={fringe} radialModulation modulationOffset={.38} />
            {detail === 'Ultra' ? <DepthOfField focusDistance={.54} focalLength={.31} bokehScale={.55} /> : <></>}
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  )
}
