import { useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { randomSequence } from '@/lib/random'

interface InstrumentProps { active: boolean; focus: number }
const tau = Math.PI * 2
const brass = { color: '#975727', specular: '#ffd29b', shininess: 46 }
const gilt = { color: '#dca558', specular: '#fff1c8', shininess: 56 }
const iron = { color: '#292025', specular: '#c49976', shininess: 32 }

function Metal({ finish }: { finish: typeof brass }) {
  const grain = useLoader(THREE.TextureLoader, '/realms/metal.webp')
  return <meshPhongMaterial {...finish} map={grain} bumpMap={grain} bumpScale={.072} />
}

function Flare({ radius, color = '#ff4518' }: { radius: number; color?: string }) {
  const uniforms = useMemo(() => ({ tint: { value: new THREE.Color(color) } }), [color])
  return (
    <mesh scale={radius}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial transparent blending={THREE.AdditiveBlending} depthWrite={false} uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 p = modelViewMatrix * vec4(0.,0.,0.,1.);
            p.xy += position.xy * length(modelMatrix[0].xyz);
            gl_Position = projectionMatrix * p;
          }`}
        fragmentShader={`
          varying vec2 vUv;
          uniform vec3 tint;
          void main() {
            float d = length(vUv * 2. - 1.);
            gl_FragColor = vec4(tint, pow(max(0.,1.-d),3.2));
            #include <colorspace_fragment>
          }`} />
    </mesh>
  )
}

function Band({ radius, width, dark = false }: { radius: number; width: number; dark?: boolean }) {
  return (
    <mesh>
      <torusGeometry args={[radius, width, 8, 96]} />
      <Metal finish={dark ? iron : gilt} />
    </mesh>
  )
}

function Divisions({ radius, count }: { radius: number; count: number }) {
  const matrix = useMemo(() => new THREE.Object3D(), [])
  return (
    <instancedMesh args={[undefined, undefined, count]} onUpdate={mesh => {
      for (let i = 0; i < count; i++) {
        const angle = i * tau / count
        matrix.position.set(radius * Math.sin(angle), radius * Math.cos(angle), 0)
        matrix.rotation.z = -angle
        matrix.scale.set(i % 6 ? .009 : .022, i % 6 ? .042 : .11, .018)
        matrix.updateMatrix()
        mesh.setMatrixAt(i, matrix.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }}>
      <boxGeometry />
      <Metal finish={gilt} />
    </instancedMesh>
  )
}

function Orbit({ index, active, focus }: InstrumentProps & { index: number }) {
  const track = useRef<THREE.Group>(null!)
  const electron = useRef<THREE.Group>(null!)
  const radius = 1.28 + index * .15
  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(delta, .06)
    track.current.rotation.z += dt * (.105 + .15 * focus) * (index === 1 ? -1 : 1)
    electron.current.rotation.z += dt * (.75 + index * .26 + focus * .48)
  })
  return (
    <group ref={track} rotation={[0, 0, index * Math.PI / 3]}>
      <group rotation={[1.03 + index * .084, 0, 0]}>
        <Band radius={radius} width={.028} dark />
        <Band radius={radius + .034} width={.012} />
        <Band radius={radius - .036} width={.011} />
        <group ref={electron} rotation={[0, 0, index * 2 + .25]}>
          <group position-x={radius}>
            <mesh>
              <sphereGeometry args={[.083, 18, 12]} />
              <meshBasicMaterial color="#fff8cc" />
            </mesh>
            <Flare radius={.56} color="#ff5918" />
          </group>
          <mesh position-x={-radius}>
            <octahedronGeometry args={[.1]} />
            <Metal finish={gilt} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// The day's contribution count drives the energy of the core and the orbital speed.
export function Nucleus({ active, focus }: InstrumentProps) {
  const crystal = useRef<THREE.Group>(null!)
  const wheel = useRef<THREE.Group>(null!)
  const core = useRef<THREE.MeshPhongMaterial>(null!)
  const t = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(delta, .06)
    t.current += dt
    crystal.current.rotation.y += dt * .8
    crystal.current.rotation.x += dt * .37
    crystal.current.scale.setScalar(THREE.MathUtils.damp(crystal.current.scale.x, .8 + focus * .25, 5, dt))
    wheel.current.rotation.z -= dt * .14
    core.current.emissiveIntensity = .4 + .42 * focus + .3 * Math.sin(t.current * 3)
  })
  return (
    <>
      <group ref={wheel} position-z={-.42}>
        <Band radius={1.77} width={.015} />
        <Divisions radius={1.685} count={96} />
      </group>
      <group ref={crystal}>
        <mesh>
          <icosahedronGeometry args={[.59, 1]} />
          <meshPhongMaterial ref={core} color="#700213" emissive="#c90809" specular="#f98968" shininess={29} flatShading />
        </mesh>
        <mesh>
          <dodecahedronGeometry args={[.73]} />
          <meshBasicMaterial color="#ffae68" wireframe />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[.92]} />
          <meshBasicMaterial color="#d18047" wireframe />
        </mesh>
      </group>
      <group position-z={.65}><Flare radius={1.24} /></group>
      {[0, 1, 2].map(index => <Orbit key={index} index={index} active={active} focus={focus} />)}
    </>
  )
}

function Cap({ side }: { side: number }) {
  return (
    <group position-y={side * 1.16} rotation-z={side === 1 ? 0 : Math.PI}>
      <mesh>
        <cylinderGeometry args={[.93, .82, .15, 48]} />
        <Metal finish={iron} />
      </mesh>
      <mesh position-y={.13}>
        <cylinderGeometry args={[.72, .89, .12, 48]} />
        <Metal finish={brass} />
      </mesh>
      <mesh position-y={.2}>
        <cylinderGeometry args={[.64, .68, .06, 48]} />
        <Metal finish={iron} />
      </mesh>
      {[-.065, .064, .19].map((y, i) => (
        <group key={y} rotation-x={Math.PI / 2} position-y={y}>
          <Band radius={[.835, .93, .72][i]} width={.027} />
          {i === 1 && <Divisions radius={.92} count={72} />}
        </group>
      ))}
      <mesh position-y={.24}>
        <octahedronGeometry args={[.21]} />
        <meshPhongMaterial color="#990506" emissive="#ed1e0a" emissiveIntensity={.58} />
      </mesh>
    </group>
  )
}

function Sand({ active }: Pick<InstrumentProps, 'active'>) {
  const flow = useRef<THREE.Points>(null!)
  const seeds = useMemo(() => {
    const rand = randomSequence(8)
    return Array.from({ length: 110 }, () => [rand(), rand() * tau, rand() * .048])
  }, [])
  const positions = useMemo(() => new Float32Array(seeds.length * 3), [seeds])
  const time = useRef(0)
  useFrame((_, dt) => {
    if (active) time.current += Math.min(.06, dt)
    const points = flow.current.geometry.attributes.position
    seeds.forEach(([start, angle, r], i) => {
      const phase = (start + time.current * 1.4) % 1
      const radius = r * (.48 + phase)
      points.setXYZ(i, Math.sin(angle) * radius, .08 - phase * phase * .84, Math.cos(angle) * radius)
    })
    points.needsUpdate = true
  })
  return (
    <points ref={flow}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffe090" size={.024} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

// Match both heaps to the inside of the glass. The silhouette brightens at
// glancing angles without a transmission pass or a second render of the scene.
const sandTop = [[.022, 0], [.082, .11], [.23, .27], [.47, .51], [.55, .655], [.35, .65], [.04, .58], [0, .57]]
  .map(([x, y]) => new THREE.Vector2(x, y))
const sandBed = [[.54, -1.1], [.565, -.956], [.39, -.92], [.07, -.75], [0, -.745]]
  .map(([x, y]) => new THREE.Vector2(x, y))
const glassVertex = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vNormal = normalMatrix * normal;
    vView = -p.xyz;
    gl_Position = projectionMatrix * p;
  }
`
const glassFragment = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 eye = normalize(vView);
    float rim = pow(1. - max(0., dot(eye, normal)), 2.3);
    vec3 reflected = reflect(-eye, normal);
    float glint = pow(max(0., dot(reflected, normalize(vec3(-.8, .45, .12)))), 42.);
    float band = pow(max(0., 1. - abs(reflected.x - .44)), 18.) * smoothstep(-.6, .4, reflected.z);
    float shine = min(1., glint + band * .57 + rim);
    gl_FragColor = vec4(mix(vec3(.6,.15,.09), vec3(1.,.84,.62), shine), .085 + .91 * shine);
    #include <colorspace_fragment>
  }
`

export function Hourglass({ active, focus }: InstrumentProps) {
  const body = useRef<THREE.Group>(null!)
  const dial = useRef<THREE.Group>(null!)
  const profile = useMemo(() => {
    const top = [[.065, 0], [.092, .11], [.24, .27], [.48, .51], [.585, .69], [.6, .89], [.55, 1.11]]
    return [...top.slice(1).reverse().map(([r, y]) => [r, -y]), ...top].map(([x, y]) => new THREE.Vector2(x, y))
  }, [])
  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(.06, delta)
    body.current.rotation.y += dt * .31
    dial.current.rotation.z = THREE.MathUtils.damp(dial.current.rotation.z, focus * Math.PI / 5, 3, dt)
  })
  return (
    <>
      <group ref={dial} position-z={-.65}>
        <Band radius={1.8} width={.012} />
        <Divisions radius={1.72} count={60} />
        {[0, 1, 2, 3].map(i => (
          <group key={i} rotation-z={i * tau / 4}>
            <mesh position-y={1.8} scale={[.065, .18, .06]}>
              <octahedronGeometry /><Metal finish={gilt} />
            </mesh>
          </group>
        ))}
      </group>
      <group rotation={[.12, 0, -.13]}>
        <group ref={body}>
          <Cap side={1} /><Cap side={-1} />
          {[0, 1, 2, 3].map(i => (
            <group key={i} rotation-y={i * Math.PI / 2 + .34}>
              <group position-x={.74}>
                <mesh>
                  <cylinderGeometry args={[.047, .047, 2.3, 12]} />
                  <Metal finish={brass} />
                </mesh>
                {[-1, 1].map(side => (
                  <mesh key={side} position-y={side * .92} scale={[.108, .32, .108]}>
                    <octahedronGeometry /><Metal finish={gilt} />
                  </mesh>
                ))}
              </group>
            </group>
          ))}
          <mesh>
            <latheGeometry args={[profile, 48]} />
            <shaderMaterial transparent depthWrite={false} vertexShader={glassVertex} fragmentShader={glassFragment} />
          </mesh>
          <mesh>
            <latheGeometry args={[sandTop, 48]} />
            <meshPhongMaterial color="#b53704" emissive="#ec3601" emissiveIntensity={.67} />
          </mesh>
          <mesh>
            <latheGeometry args={[sandBed, 48]} />
            <meshPhongMaterial color="#ff6a12" emissive="#d93001" emissiveIntensity={.65} />
          </mesh>
          <Sand active={active} />
          <Flare radius={1.18} />
          <group position-y={-.72}><Flare radius={.62} /></group>
        </group>
      </group>
    </>
  )
}

function Reel({ side, active, focus }: InstrumentProps & { side: number }) {
  const wheel = useRef<THREE.Group>(null!)
  const flange = useMemo(() => {
    const face = new THREE.Shape()
    face.absarc(0, 0, .725, 0, tau, false)
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6
      const hole = new THREE.Path()
      hole.absarc(Math.cos(a) * .435, Math.sin(a) * .435, .165, 0, tau, true)
      face.holes.push(hole)
    }
    return face
  }, [])
  const previous = useRef(focus)
  const winding = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(.06, delta)
    // Skipping across the archive should wind the reel as gently as advancing one frame.
    if (previous.current !== focus) {
      winding.current = Math.sign(focus - previous.current) * 3.6
      previous.current = focus
    }
    wheel.current.rotation.z -= dt * ((side === 1 ? .73 : .98) + winding.current)
    winding.current = THREE.MathUtils.damp(winding.current, 0, 4, dt)
  })
  return (
    <group position={[side * .78, .72, 0]}>
      <group ref={wheel}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[.69, .69, .19, 56]} />
          <Metal finish={iron} />
        </mesh>
        <mesh position-z={.11}>
          <extrudeGeometry args={[flange, { depth: .07, bevelThickness: .018, bevelSize: .018, bevelSegments: 2, curveSegments: 20 }]} />
          <Metal finish={brass} />
        </mesh>
        <group position-z={.2}>
          <Band radius={.71} width={.02} />
          <Band radius={.2} width={.022} />
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[.145, .145, .15, 8]} /><Metal finish={iron} />
          </mesh>
          <mesh position-z={.1}><octahedronGeometry args={[.09]} /><Metal finish={gilt} /></mesh>
        </group>
      </group>
    </group>
  )
}

const beamVertex = `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vUv = uv;
    vFacing = dot(normalize(normalMatrix * normal), normalize(-p.xyz));
    gl_Position = projectionMatrix * p;
  }
`
const beamFragment = `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    float shafts = .88 + .07 * sin(vUv.x * 97.) + .05 * cos(vUv.x * 244.);
    float intensity = max(0., vFacing) * shafts * pow(1. - vUv.y, 1.8);
    gl_FragColor = vec4(1.,.52,.21,intensity * .58);
    #include <colorspace_fragment>
  }
`

export function Projector({ active, focus }: InstrumentProps) {
  const lamp = useRef<THREE.PointLight>(null!)
  const t = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    t.current += Math.min(delta, .06)
    lamp.current.intensity = 2.5 + .25 * Math.sin(t.current * 7)
  })
  return (
    <group rotation={[.12, .56, .055]} position={[.22, 0, 0]} scale={.94}>
      <Reel side={-1} active={active} focus={focus} />
      <Reel side={1} active={active} focus={focus} />
      <mesh position-y={-.55}>
        <boxGeometry args={[2.02, 1.16, .87]} /><Metal finish={iron} />
      </mesh>
      {[.02, -1.12].map(y => (
        <mesh key={y} position-y={y}>
          <boxGeometry args={[2.15, .08, .96]} /><Metal finish={brass} />
        </mesh>
      ))}
      {[-.94, .94].map(x => (
        <mesh key={x} position={[x, -.56, .43]}>
          <boxGeometry args={[.065, 1.06, .055]} /><Metal finish={gilt} />
        </mesh>
      ))}
      <group position={[-.32, -.55, .46]}>
        <Band radius={.365} width={.023} />
        <mesh>
          <circleGeometry args={[.207, 3]} />
          <Metal finish={gilt} />
        </mesh>
      </group>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[.43, -.3 - i * .1, .46]}>
          <boxGeometry args={[.52, .03, .038]} /><Metal finish={brass} />
        </mesh>
      ))}
      <mesh position-y={-1.26}>
        <cylinderGeometry args={[.39, .69, .27, 32]} /><Metal finish={brass} />
      </mesh>
      <group position={[-1, -.53, 0]} rotation-z={Math.PI / 2 + .1}>
        <mesh position-y={.37}>
          <cylinderGeometry args={[.42, .28, .74, 48]} /><Metal finish={iron} />
        </mesh>
        {[.18, .54, .73].map(y => (
          <group key={y} rotation-x={Math.PI / 2} position-y={y}>
            <Band radius={.285 + y * .19} width={.045} />
          </group>
        ))}
        <mesh position-y={.76} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[.39, 40]} /><meshBasicMaterial color="#ffdf9b" />
        </mesh>
        <mesh position-y={2.29}>
          <cylinderGeometry args={[1.15, .32, 3.06, 40, 1, true]} />
          <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending}
            vertexShader={beamVertex} fragmentShader={beamFragment} />
        </mesh>
        <group position-y={.86}>
          <pointLight ref={lamp} color="#ff6a26" intensity={2.5} distance={1.9} />
          <Flare radius={1.12} color="#ff942d" />
        </group>
      </group>
    </group>
  )
}
