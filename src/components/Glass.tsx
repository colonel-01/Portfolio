import fold from '../fold.webp'
import tide from '../tide.webp'

// The tube was sampled once by .tools/qa/artwork.mts. Only its transform
// changes during the scroll, so the browser can reuse the decoded surface.
export function Glass({ twist = 3 }: { twist?: 3 | 5 }) {
  const size = twist === 3 ? 512 : 820
  return <img className="glass" src={twist === 3 ? fold : tide} alt=""
    width={size} height={size} loading="lazy" decoding="async" fetchPriority="low" />
}
