'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type ComponentProps } from 'react'
import { useRealm } from './realm-provider'

const Overlays = dynamic(() => import('./overlays').then(module => module.Overlays), {
  ssr: false,
  loading: () => <p role="status" className="realm-notice">Opening…</p>,
})

export function OverlayLoader(props: ComponentProps<typeof Overlays>) {
  const { panel } = useRealm()
  // Keep Base UI mounted after first use so exit callbacks and focus restoration run.
  const [used, setUsed] = useState(false)
  useEffect(() => { if (panel) setUsed(true) }, [panel])
  return panel || used ? <Overlays {...props} /> : null
}
