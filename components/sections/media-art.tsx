'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Film, Gamepad2 } from 'lucide-react'

export function Capsule({ id }: { id?: number }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="steam-capsule" aria-hidden="true">
      {!id || failed ? <Gamepad2 size={22} /> :
        <Image src={`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/capsule_184x69.jpg`}
          alt="" width={184} height={69} unoptimized referrerPolicy="no-referrer" onError={() => setFailed(true)} />}
    </span>
  )
}

export function Poster({ id, large = false }: { id: string; large?: boolean }) {
  const [quality, change] = useState(large ? 'maxresdefault' : 'hqdefault')
  if (!quality) return <Film className="missing-poster" size={large ? 56 : 20} aria-hidden="true" />
  return (
    <Image src={`https://i.ytimg.com/vi/${id}/${quality}.jpg`}
      alt="" width={large ? 1280 : 480} height={large ? 720 : 360} unoptimized referrerPolicy="no-referrer"
      onError={() => change(quality === 'maxresdefault' ? 'hqdefault' : '')} />
  )
}
