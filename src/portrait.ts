import portrait from './portrait.webp'
import small from './portrait-small.webp'

// Share a single candidate between the hero and About, including on HiDPI screens.
export const portraitProps = {
  src: portrait,
  srcSet: small + ' 820w, ' + portrait + ' 1254w',
  sizes: '(max-width: 600px) min(105vw, 410px), (max-width: 800px) 510px, min(59vw, max(540px, 92svh))',
  width: 1254,
  height: 1254,
}
