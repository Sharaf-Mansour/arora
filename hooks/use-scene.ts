'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRealm } from '@/components/realm-provider'
import { useVisible } from './use-visible'

export function useScene() {
  const { webgl, animate, panel, detail, abyss } = useRealm()
  const mount = useRef<HTMLDivElement>(null)
  const visible = useVisible(mount)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const onFailure = useCallback(() => setFailed(true), [])
  const available = webgl && !failed
  useEffect(() => {
    if (!visible || !available || started) return
    // Skip the chapters we fly past on a long navigation jump.
    const timer = window.setTimeout(() => setStarted(true), 160)
    return () => window.clearTimeout(timer)
  }, [visible, available, started])
  return { mount, available, render: available && started, active: visible && !panel && animate, detail, abyss, onFailure }
}
