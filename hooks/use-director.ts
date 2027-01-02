'use client'

import type Lenis from 'lenis'
import { useEffect, useRef } from 'react'

export function useDirector(animate: boolean) {
  const scroller = useRef<Lenis | null>(null)
  useEffect(() => {
    if (!animate) return
    let canceled = false
    let dispose: (() => void) | undefined
    void Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')]).then(([
      { default: Lenis }, { gsap }, { ScrollTrigger },
    ]) => {
      if (canceled) return
      gsap.registerPlugin(ScrollTrigger)
      const lenis = new Lenis({
        // RealmLink already routes and animates these anchors, including
        // the two destinations that share the Steam section.
        lerp: .12, smoothWheel: true, anchors: false,
        prevent: (node) => node.hasAttribute('data-lenis-prevent'),
      })
      scroller.current = lenis
      const raf = (time: number) => lenis.raf(time * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-camera]').forEach((scene) => {
          gsap.fromTo(scene, { scale: 1.03, yPercent: -3 }, {
            scale: 1.13, yPercent: 3, ease: 'none',
            scrollTrigger: { trigger: scene.parentElement, start: 'top bottom', end: 'bottom top', scrub: .55 },
          })
        })
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
          gsap.fromTo(element, { y: 24, opacity: .22 }, {
            y: 0, opacity: 1, duration: .85, ease: 'power3.out', clearProps: 'opacity,transform',
            scrollTrigger: { trigger: element, start: 'top 93%', once: true },
          })
        })
      })
      dispose = () => {
        context.revert()
        gsap.ticker.remove(raf)
        lenis.destroy()
        scroller.current = null
      }
    }).catch(() => { /* Native anchor navigation remains available without the motion chunk. */ })
    return () => { canceled = true; dispose?.() }
  }, [animate])
  return scroller
}
