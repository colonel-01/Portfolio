import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowDown, Pause, Play } from 'lucide-react'
import { gsap } from '../effects/scroll'
import type { Phase } from './ActivityIntro'
import { profile } from '../profile'
import './identity.css'

// The two uses share one outline. It punches through the shade and adds a
// luminous colour floor over exactly the same video pixels, even when paused.
function Lettering({phase}: {phase: Phase}) {
  const stage = useRef<SVGSVGElement>(null)
  const type = useRef<SVGGElement>(null)
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (phase !== 'reveal') return
    // Animate the source geometry so both SVG instances share the same crop.
    const motion = gsap.context(() => {
      type.current!.querySelectorAll('text').forEach((line, index) => {
        const baseline = Number(line.getAttribute('y'))
        gsap.fromTo(line, {attr: {y: baseline + 170}}, {
          attr: {y: baseline}, duration: .76, delay: .32 + index * .14, ease: 'power3.out',
        })
      })
    })
    return () => motion.revert()
  }, [phase])

  useLayoutEffect(() => {
    const fit = () => {
      const b = box.current!
      type.current!.setAttribute('transform',
        'translate(' + b.offsetLeft + ' ' + b.offsetTop + ') scale(' + b.clientWidth / 1000 + ' ' + b.clientHeight / 330 + ')')
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stage.current!)
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <svg ref={stage} className="cinema-mask" aria-hidden="true" width="100%" height="100%">
        <defs>
          <linearGradient id="grade" x2="0" y2="1">
            <stop stopColor="#071322" stopOpacity=".78" />
            <stop offset=".12" stopColor="#081424" stopOpacity=".71" />
            <stop offset=".26" stopColor="#112a43" stopOpacity=".27" />
            <stop offset=".39" stopColor="#071b31" stopOpacity=".64" />
            <stop offset=".51" stopColor="#071b31" stopOpacity=".68" />
            <stop offset="1" stopColor="#04101f" stopOpacity=".84" />
          </linearGradient>
          <linearGradient id="glacier" x2=".85" y2=".7">
            <stop stopColor="#ecfaff" stopOpacity=".87" />
            <stop offset=".42" stopColor="#b2ddff" stopOpacity=".72" />
            <stop offset=".74" stopColor="#e3f8ff" stopOpacity=".83" />
            <stop offset="1" stopColor="#96e3e4" stopOpacity=".8" />
          </linearGradient>
          <clipPath id="upper-cut"><rect width="1000" height="165" /></clipPath>
          <clipPath id="lower-cut"><rect y="165" width="1000" height="165" /></clipPath>
          <g id="lettering" ref={type} fontSize="214" fontWeight="900" letterSpacing="-10">
            <g clipPath="url(#upper-cut)">
              <text x="-4" y="157" textLength="993" lengthAdjust="spacingAndGlyphs">SHASHWAT</text>
            </g>
            <g clipPath="url(#lower-cut)">
              <text x="-9" y="321" textLength="720" lengthAdjust="spacingAndGlyphs">RANJAN.</text>
            </g>
          </g>
          <mask id="identity-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            <use href="#lettering" fill="black" />
          </mask>
        </defs>
        <rect width="100%" height="100%" mask="url(#identity-cut)" fill="url(#grade)" />
        <use href="#lettering" fill="url(#glacier)" />
      </svg>
      <div className="identity-box" ref={box}>
        <p className="profession">Software developer</p>
        <h1 id="intro">Shashwat<br />Ranjan.</h1>
        <div className="identity-note">
          <p>I write software and explore how machines learn.</p>
          <div>
            <a href={profile.resume} download>Resume <ArrowDown /></a>
            <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight /></a>
          </div>
        </div>
      </div>
    </>
  )
}

type Props = { active: boolean; reduced: boolean; phase: Phase }
export function Identity({active, reduced, phase}: Props) {
  const film = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const [small] = useState(() => matchMedia('(max-width: 760px) and (orientation: portrait)').matches)
  const source = small ? '/identity-mobile' : '/identity'
  const playing = active && phase !== 'intro' && !paused && !reduced && !failed
  useEffect(() => {
    const video = film.current!
    let cancelled = false
    if (!playing) video.pause()
    else video.play().catch(() => { if (!cancelled) setPaused(true) })
    return () => { cancelled = true; video.pause() }
  }, [playing])

  return (
    <>
      <div className="film">
        <video ref={film} muted loop playsInline autoPlay={playing} aria-hidden="true"
          preload={reduced ? 'none' : 'auto'} poster={source + '.webp'}
          src={reduced || failed ? undefined : source + '.mp4'} onError={() => setFailed(true)} />
        <Lettering phase={phase} />
      </div>
      <div className="hero-controls">
        {!failed && !reduced && (
          <button className="film-control" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play background video' : 'Pause background video'}>
            {paused ? <Play /> : <Pause />}
          </button>
        )}
        <a className="scroll" href="#philosophy" aria-label="Scroll to Philosophy">
          <svg viewBox="0 0 24 44" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M12 1v41m-6-6 6 6 6-6" />
          </svg>
        </a>
      </div>
    </>
  )
}
