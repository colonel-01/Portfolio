import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../effects/scroll'

export function useProjectFold() {
  const stack = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = stack.current!
    const media = gsap.matchMedia()
    media.add(
      {
        desktop: '(min-width: 901px) and (min-height:600px)',
        motion: '(prefers-reduced-motion: no-preference)',
      },
      (ctx) => {
        if (!ctx.conditions?.motion) return
        const wide = ctx.conditions.desktop
        const sheets = Array.from(root.querySelectorAll<HTMLElement>('.project-sheet'))
        const cards = sheets.map((s) => s.querySelector<HTMLElement>('.project')!)
        const measure = () =>
          cards.forEach((card) => {
            // Sticky travel starts only once the bottom link can be read.
            card.style.setProperty('--card-height', card.offsetHeight + 'px')
          })
        measure()
        const observer = new ResizeObserver(measure)
        cards.forEach((card) => observer.observe(card))
        sheets.forEach((sheet, i) => {
          const find = gsap.utils.selector(sheet)
          const card = cards[i]
          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: sheet,
              start: 'top 96%',
              end: wide ? 'top 26%' : 'top 18%',
              scrub: true,
            },
          })
          timeline
            .from(card, { clipPath: 'inset(0% 0% 91% 0%)', duration: 0.88 }, 0)
            .from(find('.project-visual'), { scale: wide ? 1.15 : 1.04, opacity: 0.35, duration: 0.7 }, 0)
            .from(find('h3 span'), { yPercent: 110, duration: 0.35 }, 0.13)
            .from(
              find('.project-copy p:not(.eyebrow),.outcomes'),
              { opacity: 0, y: 18, duration: 0.31, stagger: 0.06 },
              0.33,
            )
            .from(find('.tech-list,.text-link'), { opacity: 0, y: 12, duration: 0.25, stagger: 0.07 }, 0.68)
          if (wide && i > 0) {
            gsap.to(cards[i - 1], {
              scale: 0.955,
              transformOrigin: '50% 0%',
              ease: 'none',
              scrollTrigger: { trigger: sheet, start: 'top 95%', end: 'top 52%', scrub: true },
            })
          }
        })
        // Expanding the optional labs or rating history moves every section below.
        const refresh = new ResizeObserver(() => ScrollTrigger.refresh())
        refresh.observe(document.body)
        return () => {
          refresh.disconnect()
          observer.disconnect()
        }
      },
    )
    return () => media.revert()
  }, [])
  return stack
}
