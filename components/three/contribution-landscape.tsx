'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { graphics, type Detail } from '@/data/realms'
import { Resolution } from './resolution'

interface Props {
  days: { value: number; level: number }[]
  selected: number
  select: (index: number) => void
  detail: Detail
  active: boolean
  onFailure: () => void
  onReady: () => void
}

const colors = ['#292124', '#791929', '#c92d32', '#ff6135', '#ff9a52', '#ffdd94'].map(color => new THREE.Color(color))
const ivory = new THREE.Color('#fff7e0')

function Columns({ days, selected, select, active, onReady }: Omit<Props, 'detail' | 'onFailure'>) {
  const pillars = useRef<THREE.InstancedMesh>(null!)
  const marker = useRef<THREE.Mesh>(null!)
  const stage = useRef<THREE.Group>(null!)
  const progress = useRef(active ? 0 : 1)
  const { size, camera, invalidate } = useThree()
  const field = useMemo(() => {
    const weeks = Math.ceil(days.length / 7)
    const peak = Math.max(1, ...days.map(day => day.value))
    const zoom = size.width / (weeks + 2.6)
    // Orthographic projection at 45°. Fit the full week and the tallest
    // column in the viewport, even on a narrow phone in portrait mode.
    const span = size.height / zoom * Math.SQRT2
    const depth = span * .065
    const positions = days.map(({ value }, i) => {
      const height = span * (.018 + .44 * Math.sqrt(value / peak))
      const x = Math.floor(i / 7) - (weeks - 1) / 2
      const z = (i % 7 - 3) * depth
      return new THREE.Matrix4().makeScale(.86, height, depth * .83).setPosition(x, height / 2, z)
    })
    const tilt = new THREE.Matrix4()
    tilt.elements[8] = -.26 / depth
    return { positions, tilt, zoom, center: .245 * span }
  }, [days, size.width, size.height])

  useLayoutEffect(() => {
    camera.position.set(0, field.center + 42, 42)
    camera.lookAt(0, field.center, 0)
    camera.zoom = field.zoom
    camera.updateProjectionMatrix()
    const mesh = pillars.current
    field.positions.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    invalidate()
  }, [field, camera, invalidate])

  useLayoutEffect(() => {
    const mesh = pillars.current
    days.forEach((day, i) => mesh.setColorAt(i, i === selected ? ivory : colors[day.level]))
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    const matrix = field.positions[selected].elements
    // A pin at the exact day stays legible behind taller neighbours.
    marker.current.position.set(matrix[12], matrix[5] + .44, matrix[14])
    invalidate()
  }, [days, field, selected, invalidate])

  const ready = useRef(false)
  useFrame((_, dt) => {
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    const t = progress.current = active ? Math.min(1, progress.current + Math.min(.06, dt) * 1.45) : 1
    stage.current.scale.y = .1 + .9 * (1 - (1 - t) ** 3)
    if (t < 1) invalidate()
  })

  return (
    <>
      <ambientLight intensity={.68} />
      <directionalLight position={[2, 8, 1]} intensity={3.1} color="#fff2e5" />
      <directionalLight position={[-4, 2, 3]} intensity={1.65} color="#ff9970" />
      <group ref={stage}>
        <group matrix={field.tilt} matrixAutoUpdate={false}>
          <instancedMesh ref={pillars} args={[undefined, undefined, days.length]}
            onPointerMove={event => {
              if (event.pointerType === 'mouse' && event.instanceId != null) select(event.instanceId)
            }}
            onClick={event => { if (event.instanceId != null) select(event.instanceId) }}>
            <boxGeometry />
            <meshLambertMaterial toneMapped={false} />
          </instancedMesh>
          <mesh ref={marker} renderOrder={1}>
            <octahedronGeometry args={[.3]} />
            <meshBasicMaterial toneMapped={false} depthTest={false} color="#fffdf0" />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default function ContributionLandscape({ detail, onFailure, ...props }: Props) {
  const dpr = Math.max(1, graphics[detail].dpr)
  return (
    <Canvas orthographic flat frameloop="demand" dpr={dpr} camera={{ near: .1, far: 150 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <Resolution ceiling={dpr} onFailure={onFailure} />
      <Columns {...props} />
    </Canvas>
  )
}
