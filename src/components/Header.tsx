import { useEffect, useRef, useState } from 'react'
import { Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { useScrollMarker } from '../hooks/useScrollMarker'
import { navigation, profile } from '../profile'
import { Aurora } from './Aurora'
import './menu.css'

type Props = { atTop: boolean; light: boolean; onTheme: () => void }

export function Header({ atTop, light, onTheme }: Props) {
  const current = useScrollMarker('[data-nav]', 0.28) || 'home'
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const audio = useRef<AudioContext | null>(null)
  useEffect(() => () => { void audio.current?.close() }, [])

  function chime() {
    if (!window.AudioContext) return
    const context = audio.current ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    const tone = context.createOscillator()
    const volume = context.createGain()
    const now = context.currentTime
    tone.frequency.setValueAtTime(540, now)
    tone.frequency.exponentialRampToValueAtTime(780, now + 0.07)
    volume.gain.setValueAtTime(0.025, now)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
    tone.connect(volume).connect(context.destination)
    tone.start()
    tone.stop(now + 0.17)
  }

  function openMenu() {
    dialog.current?.showModal()
    setOpen(true)
  }

  const controls = (
    <>
      <button className="icon" aria-label={light ? 'Switch to Midnight Slate' : 'Switch to Glacier'}
        onClick={() => { onTheme(); if (sound) chime() }}>
        {light ? <Sun /> : <Moon />}
      </button>
      <button className="icon" aria-label="Sound effects" aria-pressed={sound}
        onClick={() => { if (!sound) chime(); setSound(!sound) }}>
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
    </>
  )

  return (
    <header className="menu-shell" data-at-top={atTop}>
      <div className="progress" aria-hidden="true" />
      <div className="intro-nav" inert={!atTop}>
        <nav aria-label="Quick links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
          <button aria-label="Open full menu" aria-haspopup="dialog" aria-controls="navigation" aria-expanded={open} onClick={openMenu}>More</button>
        </nav>
        <div className="utilities">{!open && controls}</div>
      </div>
      <button className="toggle-menu" aria-label="Open navigation" aria-haspopup="dialog"
        aria-controls="navigation" aria-expanded={open} onClick={openMenu}>
        <span /><span /><span />
      </button>
      <dialog ref={dialog} id="navigation" className="menu-panel" aria-label="Navigation"
        onClose={() => setOpen(false)}>
        <button className="toggle-menu" aria-label="Close navigation" onClick={() => dialog.current?.close()}>
          <span /><span /><span />
        </button>
        <div className="menu-silk">{open && <Aurora />}</div>
        <nav aria-label="Main navigation">
          {navigation.map(([id, label], i) => (
            <a key={id} href={'#' + id} style={{animationDelay: i * 38 + 'ms'}}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => { dialog.current?.close(); if (sound) chime() }}>
              <small aria-hidden="true">0{i+1}</small>{label}
            </a>
          ))}
        </nav>
        <div className="utilities flex items-center gap-1">
          {open && controls}
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="menu-github">GitHub ↗</a>
        </div>
      </dialog>
    </header>
  )
}
