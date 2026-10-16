// Optimises the source photographs in .imgtmp/ into public/images/.
//
// The originals are downloaded from Unsplash at 1800px and committed nowhere.
// What ships is what this script writes: resized to the sizes the page actually
// renders them at, stripped of metadata, and re-encoded so a 560KB source
// download does not become a 560KB page weight.
//
// This is not part of `npm run build`. It runs when the images change, and the
// output is committed, because a build that reaches the network is a build that
// fails on a plane.
//
//   npm run photos
import { mkdirSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, '.imgtmp')
const OUT = path.join(ROOT, 'public', 'images')

// TWO WIDTHS PER PHOTOGRAPH, AND THE MARKUP PICKS BETWEEN THEM.
//
// One 1600px file each was shipping roughly 2.4 times the pixels any display
// asked for. The widest slot on the site is about 660 CSS px, and Lighthouse put
// a 97 KiB saving on the largest image alone.
//
//   800   the standard-display size. The widest slot is 660 CSS px, so this
//         covers it with headroom, and it is what a phone or a 1x laptop
//         downloads.
//   1600  the 2x size, for a retina display and for the slots that run the full
//         container width on a wide screen.
//
// The small size is 800 rather than 660 because object-fit crops at render
// time: a 4:3 file dropped into a 5:4 slot loses its sides, so the file has to
// be wider than the box it lands in. 800 is that margin.
//
// Every <img> on the site carries `srcSet="...-800.jpg 800w, ...-1600.jpg 1600w"`
// and a `sizes` attribute. Without `sizes` a browser assumes the image is full
// viewport width and picks the large file every time, which would undo this.
const WIDTHS = [800, 1600]
const QUALITY = 78

mkdirSync(OUT, { recursive: true })

const sources = readdirSync(SRC).filter((f) => f.endsWith('.jpg'))

if (!sources.length) {
  console.error(`no source images in ${SRC}`)
  process.exit(1)
}

let total = 0
let written = 0

for (const file of sources) {
  const base = file.replace(/\.jpg$/, '')

  for (const width of WIDTHS) {
    const out = path.join(OUT, `${base}-${width}.jpg`)
    const info = await sharp(path.join(SRC, file))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      // Progressive, because these are large images below the fold on a long
      // page and a progressive JPEG gives the browser something to paint early.
      .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
      .toFile(out)

    total += info.size
    written += 1
    console.log(`${base}-${width}.jpg  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)}KB`)
  }
}

console.log(`\n${written} files from ${sources.length} photographs, ${(total / 1024).toFixed(0)}KB total`)
