import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import './laptop.css'

// Reserve exactly the final SVG geometry. Load each decorative subtree once,
// early enough for its entrance, without deferring content or hash targets.
export function NearArt({ laptop = false, children }: { laptop?: boolean; children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setNear(true)
    }, { rootMargin: '850px 0px' })
    observer.observe(slot.current!)
    return () => observer.disconnect()
  }, [])
  const placeholder = (
    <div ref={slot} className={laptop ? 'laptop-stage' : 'project-art'} aria-hidden="true">
      <svg className={laptop ? 'machine' : undefined} viewBox={laptop ? '0 0 1200 610' : '0 0 600 400'} />
    </div>
  )
  return near ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder
}
