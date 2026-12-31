'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { graphics, type Detail } from '@/data/realms'
import { randomSequence } from '@/lib/random'
import { Resolution } from './resolution'

type ChartProps = {
  nodes: { x: number; y: number }[]
  selected: number
  detail: Detail
  abyss: boolean
  active: boolean
  onFailure: () => void
}

function Network({ nodes, selected, abyss, detail }: ChartProps) {
  const globe = useRef<THREE.Group>(null!)
  const link = useRef<THREE.Group>(null!)
  const point = useRef<THREE.Mesh>(null!)
  const { width, height } = useThree((state) => state.viewport)
  const targets = useMemo(() => nodes.map(({ x, y }) => new THREE.Vector3((x-50)*10, (48-y)*8, 0)), [nodes])
  const [cloud, coordinates] = useMemo(() => {
    const rand = randomSequence(708)
    const cloud = Float32Array.from({ length: graphics[detail].embers * 3 }, (_, i) => (rand() - .5) * [1000,800,360][i%3])
    const coordinates: number[] = []
    for (let i = 0; i < 900; i++) {
      const radius = rand() * 64 + 86
      const angle = rand() * 2 * Math.PI
      const tilt = Math.acos(2 * rand() - 1)
      const x = radius * Math.cos(angle) * Math.sin(tilt)
      const y = radius * Math.cos(tilt)
      const z = radius * Math.sin(angle) * Math.sin(tilt)
      coordinates.push(x, y, z)
    }
    return [cloud, new Float32Array(coordinates)]
  }, [detail])
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0,0,178), targets[selected]), [targets, selected])
  const highlighted = useMemo(() => curve.getPoints(48), [curve])
  useFrame(({ camera, clock }, dt) => {
    const target = targets[selected]
    const time = clock.elapsedTime
    const rate = abyss ? .46 : .18
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x*.075, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y*.085, 3, dt)
    camera.lookAt(0,0,0)
    globe.current.rotation.set(.32 + Math.sin(time*.36)*.23, time*rate, time*.067)
    const targetRotation = Math.PI * selected / nodes.length
    link.current.rotation.y = THREE.MathUtils.damp(link.current.rotation.y, targetRotation, 2.2, dt)
    link.current.rotation.z = -time*.26
    curve.getPoint((time*.5)%1, point.current.position)
  })
  return (
    <group scale={[width/1000,height/800,1]} position-y={height*.02}>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[cloud,3]} /></bufferGeometry>
        <pointsMaterial size={1.5} transparent opacity={.46} color="#b89b72" />
      </points>
      {targets.map((target,i) => (
        <Line key={i} points={i === selected ? highlighted : [[0,0,0], target]} lineWidth={i === selected ? 1.3 : .85}
          color={i === selected ? '#ff3b24' : '#b89b72'} transparent opacity={i === selected ? .78 : .36} />
      ))}
      <mesh ref={point}><sphereGeometry args={[5,10,10]} /><meshBasicMaterial color="#e8e3dc" /></mesh>
      <group ref={globe}>
        <points>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[coordinates,3]} /></bufferGeometry>
          <pointsMaterial size={2.4} transparent color={abyss ? '#b11226' : '#ff3b24'} blending={THREE.AdditiveBlending} />
        </points>
        <mesh><icosahedronGeometry args={[115,2]} /><meshBasicMaterial wireframe color="#ff3b24" opacity={.42} transparent /></mesh>
        <mesh><icosahedronGeometry args={[83,0]} /><meshBasicMaterial color="#09090b" /></mesh>
        <mesh><icosahedronGeometry args={[85,0]} /><meshBasicMaterial wireframe color="#b89b72" /></mesh>
      </group>
      <group ref={link}>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} rotation={[.83+i*.41,.36,i*.64]}>
            <torusGeometry args={[177+i*16,.82,5,106]} />
            <meshBasicMaterial color={i % 2 ? '#b89b72' : '#b11226'} transparent opacity={.72} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function StarChart(props: ChartProps) {
  const dpr = graphics[props.detail].dpr
  return (
    <Canvas flat orthographic frameloop={props.active ? 'always' : 'never'} dpr={Math.min(dpr, devicePixelRatio)}
      gl={{ alpha: true, antialias: props.detail !== 'Low' }} camera={{ position: [0,0,850], far: 1900, near: .1 }}>
      <Resolution ceiling={dpr} onFailure={props.onFailure} />
      <Network {...props} />
    </Canvas>
  )
}
