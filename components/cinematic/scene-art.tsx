'use client'

import Image from 'next/image'
import dynamic from 'next/dynamic'
import { useScene } from '@/hooks/use-scene'
import { GraphicsBoundary } from './graphics-boundary'

const Mechanism = dynamic(() => import('@/components/three/mechanism'), { ssr: false })
export type Scene = 'observatory' | 'arena' | 'theatre'

export function SceneArt({ scene, focus }: { scene: Scene; focus: number }) {
  const { mount, render, active, detail, abyss, onFailure } = useScene()

  return (
    <div className={`scene-art ${scene}`} aria-hidden="true" data-abyss={abyss}>
      <div className="scene-painting">
        <Image src={`/realms/${scene}.webp`} unoptimized fill alt="" />
        <div className="mechanism" ref={mount}>
          {render &&
            <GraphicsBoundary onFailure={onFailure}>
              <Mechanism scene={scene} focus={focus} detail={detail} abyss={abyss}
                active={active} onFailure={onFailure} />
            </GraphicsBoundary>}
        </div>
      </div>
    </div>
  )
}
