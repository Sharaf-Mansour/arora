'use client'

import { useEffect, useState, type RefObject } from 'react'

export function useVisible(ref: RefObject<Element | null>, margin = '0px') {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    let inFrame = typeof IntersectionObserver === 'undefined'
    const sync = () => setVisible(inFrame && !document.hidden)
    const observer = inFrame ? null : new IntersectionObserver(([entry]) => {
      inFrame = entry.isIntersecting
      sync()
    }, { rootMargin: margin })
    observer?.observe(element)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ref, margin])
  return visible
}
