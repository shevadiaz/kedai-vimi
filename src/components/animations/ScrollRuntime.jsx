import { useEffect } from 'react'
import 'lenis/dist/lenis.css'
import { loadScrollTools } from '../../lib/scrollTools'

export default function ScrollRuntime() {
  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    Promise.all([import('lenis'), loadScrollTools()])
      .then(([lenisModule, { gsap, ScrollTrigger }]) => {
        if (disposed) return

        const lenis = new lenisModule.default({
          anchors: true,
          autoRaf: false,
          respectReducedMotion: true,
          smoothWheel: true,
          syncTouch: false,
        })
        const onScroll = () => ScrollTrigger.update()
        const onTick = time => lenis.raf(time * 1000)

        lenis.on('scroll', onScroll)
        gsap.ticker.add(onTick)
        gsap.ticker.lagSmoothing(0)
        ScrollTrigger.refresh()
        cleanup = () => {
          lenis.off('scroll', onScroll)
          gsap.ticker.remove(onTick)
          gsap.ticker.lagSmoothing(500, 33)
          lenis.destroy()
        }
      })
      .catch(error => console.error('Unable to initialize smooth scrolling.', error))

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return null
}
