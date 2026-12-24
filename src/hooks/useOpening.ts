import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../effects/scroll'

export function useOpening(setInView: (visible: boolean) => void) {
  const opening = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = opening.current!
    const select = gsap.utils.selector(root)
    const hero = select('.hero')[0]
    // Natural flow uses intersection; the sticky zoom owns its own fade threshold.
    const visibility = new IntersectionObserver(([entry]) => {
      if (!root.classList.contains('zoom')) setInView(entry.intersectionRatio >= .45)
    }, {threshold: .45})
    visibility.observe(hero)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const phone = matchMedia('(max-width: 800px), (max-height: 679px)')
      const economy = document.documentElement.classList.contains('economy')
      // Use natural flow on phones and short screens.
      const scene = gsap.matchMedia()
      scene.add({
        compact: phone.media, tallPhone: '(max-width: 540px) and (min-height: 740px)', all: 'all',
      }, context => {
        const compact = context.conditions?.compact
        if (compact || economy) {
          gsap.to(select('.film'), { scale: 1.065, ease: 'none',
            scrollTrigger: { trigger: hero, start: 'bottom 95%', end: 'bottom top', scrub: true } })
          gsap.from(select('.sculpture'), { scale: .82, ease: 'none',
            scrollTrigger: { trigger: select('.philosophy')[0], start: 'top bottom', end: 'center center', scrub: true } })
          if (economy) return
          if (!context.conditions?.tallPhone) {
            gsap.to(select('.encounter'), { scale: 1.1, ease: 'none',
              scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top 45%', scrub: true } })
            return
          }
        }
        const mode = compact ? 'compact-cross' : 'zoom'
        root.classList.add(mode)
        // Keep both hash targets in normal flow. Only the painted About layer
        // moves, cancelling page travel until the composition clears it.
        const marker = select('#philosophy')[0]
        const about = document.getElementById('about')!
        const distance = () => about.offsetTop - marker.offsetTop
        const crossing = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: marker, start: 'top top', endTrigger: about, end: 'top top',
            invalidateOnRefresh: true, scrub: true },
        })
        crossing.fromTo('.about', { y: () => -distance() }, { y: 0, duration: 1 }, 0)
          .fromTo('.story', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .48 }, .52)
          .fromTo('.exposure img', { scale: 1.13 }, { scale: 1, duration: .65 }, .35)
          .to(select('.encounter'), { scale: compact ? 1.12 : 1.16, yPercent: -5, duration: .96 }, 0)
          .to(select('.statement,.afterthought'), { scale: 1.06, filter: compact ? 'none' : 'blur(4px)', duration: .48 }, .07)
          .to(select('.statement p,.statement h2,.afterthought span'), { autoAlpha: 0, duration: .44 }, .09)
          .to(select('.philosophy'), { autoAlpha: 0, duration: .63 }, .32)
        const cleanup = () => {
          root.classList.remove(mode, 'covered', 'past-hero')
          hero.inert = false
          setInView(hero.getBoundingClientRect().bottom >= hero.offsetHeight * .45)
        }
        if (compact) return cleanup
        // Sticky scenes intersect the viewport even when completely covered.
        // Only change visibility at the fade boundaries, not every frame.
        root.classList.add('covered')
        setInView(window.scrollY < marker.offsetTop * .48)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root, start: 'top top', end: () => '+=' + select('#philosophy')[0].offsetTop,
            scrub: true, onUpdate: self => {
              root.classList.toggle('covered', self.progress < .31)
              root.classList.toggle('past-hero', self.progress >= .94)
              const inactive = self.progress >= .48
              if (hero.inert !== inactive) {
                hero.inert = inactive
                setInView(!inactive)
              }
            } },
        })
        tl.to(select('.film'), { scale: 1.12, transformOrigin: '50% 58%', duration: .95 }, 0)
          .to(select('.hero-controls'), { autoAlpha: 0, duration: .24 }, 0)
          .to(select('.film'), { opacity: .32, duration: .52 }, .08)
          .to(hero, { autoAlpha: 0, duration: .55 }, .37)
          .from(select('.sculpture'), { scale: .58, rotation: -24, duration: .68 }, .32)
          .from(select('.reach-left'), { xPercent: -15, duration: .62 }, .38)
          .from(select('.reach-right'), { xPercent: 15, duration: .62 }, .38)
          .from(select('.statement,.afterthought'), { opacity: 0, y: 20, duration: .3 }, .7)
        return cleanup
      })
      return () => scene.revert()
    })
    return () => {
      visibility.disconnect()
      media.revert()
    }
  }, [setInView])
  return opening
}
