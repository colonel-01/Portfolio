import { useLayoutEffect, useSyncExternalStore } from 'react'
import { gsap, ScrollTrigger } from '../effects/scroll'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(update: () => void) {
  reduced.addEventListener('change', update)
  return () => reduced.removeEventListener('change', update)
}

export function usePageMotion() {
  const minimal = useSyncExternalStore(subscribe, () => reduced.matches)
  useLayoutEffect(() => {
    // Font swaps can move the milestones after the initial GSAP measurements.
    const initialHeight = document.body.offsetHeight
    let disposed = false
    document.fonts.ready.then(() => {
      if (!disposed && initialHeight !== document.body.offsetHeight) ScrollTrigger.refresh()
    })
    const motion = gsap.context(() => {
      gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true } })
      if (minimal) return
      gsap.fromTo('.timeline-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.milestones', start: 'top 48%', end: 'bottom 48%', scrub: true } })
      gsap.fromTo('.tide', { scale: 0 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 20%', scrub: true } })
    })
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (item.intersectionRatio < .1) continue
        item.target.classList.add('entered')
        observer.unobserve(item.target)
      }
    }, { threshold: .1 })
    if (!minimal) {
      document.querySelectorAll('.reveal:not(.entered)').forEach(node => observer.observe(node))
    }
    return () => {
      disposed = true
      observer.disconnect()
      motion.revert()
    }
  }, [minimal])
  return minimal
}
