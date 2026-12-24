import portrait from './portrait.webp'
import small from './portrait-small.webp'

// The editorial portrait is used only in About.
export const portraitProps = {
  src: portrait,
  srcSet: small + ' 820w, ' + portrait + ' 1254w',
  sizes: '(max-width: 600px) min(105vw, 410px), (max-width: 800px) 510px, min(60vw, max(540px, 94svh))',
  width: 1254,
  height: 1254,
}
