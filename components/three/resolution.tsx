import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

export function Resolution({ ceiling, onFailure }: { ceiling: number; onFailure: () => void }) {
  const { gl, setDpr } = useThree()
  const sample = useRef({ frames: 0, elapsed: 0, dpr: 1 })
  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio, ceiling)
    sample.current = { frames: 0, elapsed: 0, dpr }
    setDpr(dpr)
    gl.domElement.addEventListener('webglcontextlost', onFailure)
    return () => gl.domElement.removeEventListener('webglcontextlost', onFailure)
  }, [ceiling, setDpr, gl, onFailure])
  useFrame((_, delta) => {
    const state = sample.current
    if (delta > .5) return
    state.elapsed += delta
    state.frames++
    if (state.elapsed < 2.5) return
    const fps = state.frames / state.elapsed
    const target = Math.min(devicePixelRatio, ceiling)
    const next = fps < 38 ? Math.max(.68, state.dpr * .8) : fps > 57 ? Math.min(target, state.dpr + .1) : state.dpr
    if (Math.abs(state.dpr - next) > .025) setDpr(next)
    sample.current = { frames: 0, elapsed: 0, dpr: next }
  })
  return null
}
