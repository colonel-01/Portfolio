import { portraitProps } from '../portrait'
import { useSketch } from '../hooks/useSketch'

export function Portrait({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { image, overlay } = useSketch(active, reduced)
  return (
    <div className="portrait">
      <img ref={image} {...portraitProps} fetchPriority="high" alt="Backlit portrait silhouette" />
      <canvas ref={overlay} aria-hidden="true" data-sketch />
      <div className="sketch-hint" aria-hidden="true">
        <span className="mouse-label">Move to sketch</span>
        <span className="touch-label">Swipe to sketch</span>
        <svg viewBox="0 0 116 95" fill="none" stroke="currentColor">
          <path d="M114 1Q52 9 15 80" />
          <circle cx="15" cy="80" r="12" />
          <circle cx="15" cy="80" r="2" fill="currentColor" />
        </svg>
      </div>
    </div>
  )
}

