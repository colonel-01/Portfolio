import { useRef, useState } from 'react'
import { usePageMotion } from './hooks/usePageMotion'
import { ArrowDown, ArrowUpRight, Pointer } from 'lucide-react'
import { Header } from './components/Header'
import { Aurora } from './components/Aurora'
import { Portrait } from './components/Portrait'
import { Philosophy } from './components/Philosophy'
import { Details } from './components/Details'
import { usePointer } from './hooks/usePointer'
import { useOpening } from './hooks/useOpening'
import { useVisibility } from './hooks/useVisibility'
import { profile } from './profile'

// These sections have independent state, not hero visibility or theme props.
const details = <Details />
const philosophy = <Philosophy />

export function App() {
  const hero = useRef<HTMLElement>(null)
  const [light, setLight] = useState(false)
  const opening = useOpening()
  const reduced = usePageMotion()
  const active = useVisibility(hero)
  const { hand, light: pool } = usePointer(reduced)

  return (
    <main data-theme={light ? 'glacier' : 'midnight'}>
      <div ref={hand} className="hand" aria-hidden="true"><Pointer /></div>
      <div className="pool" ref={pool} aria-hidden="true" />
      <Header light={light} onTheme={() => setLight(!light)} />
      <div id="home" ref={opening}>
      <div className="opening-frame">
      <section ref={hero} className="hero" data-active={active} aria-labelledby="intro">
        <div className="atmosphere" aria-hidden="true">
          <div className="mist" />
          <div className="mist distant" />
          <Aurora />
        </div>
        <Portrait active={active} reduced={reduced} />
        <div className="copy">
          <p className="role">{profile.role}</p>
          <h1 id="intro">I build AI tools<br />and network<br /><span>software.</span></h1>
          <p className="description">I study machine learning at BMS College of Engineering in Bengaluru.</p>
          <div className="actions flex items-center">
            <a href="#work" className="primary">Explore My Work <ArrowUpRight /></a>
            <a href="#contact" className="secondary">Let’s Connect <ArrowUpRight /></a>
          </div>
        </div>
        <div className="socials flex items-center">
          <a href={profile.resume} download>Resume <ArrowDown /></a>
          <a href={profile.github}>GitHub <ArrowUpRight /></a>
          <a href={profile.linkedIn}>LinkedIn <ArrowUpRight /></a>
        </div>
        <a className="scroll" href="#philosophy" aria-label="Scroll to Philosophy"><ArrowDown /></a>
      </section>
      <div id="philosophy" data-nav />
      {philosophy}
      </div>
      </div>
      {details}
    </main>
  )
}
