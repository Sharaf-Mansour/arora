'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { useRealm } from '@/components/realm-provider'
import { useVisible } from '@/hooks/use-visible'
import { GraphicsBoundary } from './graphics-boundary'
import { randomSequence } from '@/lib/random'

const ThroneScene = dynamic(() => import('@/components/three/throne-scene'), { ssr: false })
const rand = randomSequence(112)
const cinders = Array.from({ length: 56 }, () => ({
  left: `${rand() * 100}%`, top: `${rand() * 105}%`,
  width: `${1 + rand() * 2}px`, height: `${1 + rand() * 3}px`,
  animationDuration: `${5 + rand() * 12}s`, animationDelay: `${-rand() * 17}s`,
}))

export function ThroneStage() {
  const { detail, webgl, animate, panel, abyss, loseGraphics } = useRealm()
  const stage = useRef<HTMLDivElement>(null)
  const visible = useVisible(stage)
  const [started, setStarted] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (visible && animate && webgl) setStarted(true)
  }, [visible, animate, webgl])
  const live = started && webgl && animate

  return (
    <div aria-hidden="true" ref={stage} className="throne-stage" data-paused={!visible || !animate}>
      <div className="vista">
        <Image className="throne-still" src="/realms/throne.webp" fill preload unoptimized alt="" />
        {live && <div className="sky-canvas" data-ready={ready}>
          <GraphicsBoundary onFailure={loseGraphics}>
            <ThroneScene detail={detail} abyss={abyss} active={visible && !panel} onReady={setReady} onFailure={loseGraphics} />
          </GraphicsBoundary>
        </div>}
      </div>
      <div className="atmosphere" />
      <div className="ash">{cinders.map((style, i) => <i key={i} style={style} />)}</div>
    </div>
  )
}
