/**
 * A photograph, at the right size for the screen looking at it.
 *
 * EVERY IMAGE ON THIS SITE GOES THROUGH THIS COMPONENT. scripts/optimise-images.mjs
 * writes each photograph at two widths - 800 and 1600 - and this picks between
 * them with srcset, so a phone downloads about 60KB where it used to download
 * about 180KB. Lighthouse put a 97 KiB saving on the largest image alone.
 *
 * THE `sizes` ATTRIBUTE IS THE LOAD-BEARING HALF. Without it a browser assumes
 * an image is as wide as the viewport, picks the 1600 file every time, and the
 * second width is pure dead weight in the repository. The default here is the
 * width of the commonest slot on the site - a photograph beside copy, which is
 * just over half the container - and any caller that lands somewhere wider
 * passes its own.
 *
 * THE `src` IS THE LARGE FILE. It is what a browser with no srcset support
 * falls back to, and there are none left that matter, but the fallback should
 * be the sharper one rather than the blurrier one.
 *
 * `width` and `height` are required and are not decoration: they are what stops
 * the page reflowing as each photograph lands, which is a layout shift the
 * responsive suite measures.
 */
export default function Photo({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 900px) 100vw, 640px',
  className,
  priority = false,
}) {
  // The data files store the unsuffixed name - '/images/team-meeting.jpg' - so
  // there is one thing to change if a photograph is ever replaced, and the two
  // widths are derived from it here rather than written out twice per image.
  const base = String(src).replace(/\.jpg$/, '')

  return (
    <img
      src={`${base}-1600.jpg`}
      srcSet={`${base}-800.jpg 800w, ${base}-1600.jpg 1600w`}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      // A photograph above the fold is fetched eagerly and early; everything
      // else waits until it is scrolled near. `priority` is the one prop a hero
      // passes and nothing else does.
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      {...(className ? { className } : {})}
    />
  )
}
