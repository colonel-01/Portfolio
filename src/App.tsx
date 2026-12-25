import { useLayoutEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { usePageMotion } from './hooks/usePageMotion'
import { Pointer } from 'lucide-react'
import { Header } from './components/Header'
import { ActivityIntro, type Phase } from './components/ActivityIntro'
import { Identity } from './components/Identity'
import { Philosophy } from './components/Philosophy'
import { Details } from './components/Details'
import { usePointer } from './hooks/usePointer'
import { useOpening } from './hooks/useOpening'
import { useVisibility } from './hooks/useVisibility'

// These sections have independent state, not hero visibility or theme props.
const details = <Details />
const philosophy = <Philosophy />

export function App() {
  const hero = useRef<HTMLElement>(null)
  const [light, setLight] = useState(false)
  const [inView, setInView] = useState(true)
  const opening = useOpening(setInView)
  const reduced = usePageMotion()
  const active = useVisibility(hero)
  const { hand, light: pool } = usePointer(reduced)

  const [phase, setPhase] = useState<Phase>('intro')
  useLayoutEffect(() => {
    // The browser can resolve the initial fragment before React creates its
    // target. Align it behind the intro, never on ordinary hash navigation.
    if (phase !== 'intro' || !location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    const align = () => target.scrollIntoView({ behavior: 'instant', block: 'start' })
    align()
    let disposed = false
    document.fonts.ready.then(() => {
      if (!disposed && location.hash === '#' + target.id) align()
    })
    return () => { disposed = true }
  }, [phase])

  return (
    <main data-theme={light ? 'glacier' : 'midnight'} data-phase={phase}>
      <ActivityIntro reduced={reduced} phase={phase} change={setPhase} />
      <div ref={hand} className="hand" aria-hidden="true"><Pointer /></div>
      <div className="pool" ref={pool} aria-hidden="true" />
      <Header atTop={inView} light={light} onTheme={() => setLight(!light)} />
      <div id="home" ref={opening}>
        <div className="opening-frame">
          <section ref={hero} className="hero" data-active={active} aria-labelledby="intro">
            <Identity active={active && inView} reduced={reduced} phase={phase} />
          </section>
          <div id="philosophy" data-nav />
          {philosophy}
        </div>
      </div>
      {details}
      <Analytics />
    </main>
  )
}
