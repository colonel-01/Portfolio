import { useRef } from 'react'
import { useVisibility } from '../hooks/useVisibility'
import { Glass } from './Glass'
import { Aurora } from './Aurora'
import smallHands from '../hands-small.webp'
import hands from '../hands.webp'
import './philosophy.css'

export function Philosophy() {
  const section = useRef<HTMLElement>(null)
  const visible = useVisibility(section)
  return (
    <section className="philosophy" ref={section} data-active={visible} aria-labelledby="philosophy-title">
      <div className="statement">
        <h2 id="philosophy-title" className="eyebrow">The philosophy</h2>
        <p>Engineering precision<br />meets <em>design intuition.</em></p>
      </div>
      <div className="encounter" aria-hidden="true">
        <Aurora />
        {(['left', 'right'] as const).map(side => (
          <div key={side} className={'reach reach-' + side}>
            <img src={hands} srcSet={smallHands + ' 1000w, ' + hands + ' 1983w'}
              sizes="(max-width: 600px) min(122vw, 500px), (max-width: 800px) 122vw, 88vw"
              width="1983" height="793" loading="lazy" fetchPriority="low" decoding="async" alt="" />
          </div>
        ))}
        <div className="sculpture"><Glass /></div>
      </div>
      <p className="afterthought"><span>Every pixel, every interaction, every line of code is an opportunity to create something that <strong>moves people.</strong></span></p>
    </section>
  )
}
