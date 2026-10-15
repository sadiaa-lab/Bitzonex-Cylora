// Optimises the source photographs in .imgtmp/ into public/images/.
//
// The originals are downloaded from Unsplash at 1800px and committed nowhere.
// What ships is what this script writes: resized to the largest size the page
// actually renders them at, stripped of metadata, and re-encoded so a 560KB
// source download does not become a 560KB page weight.
//
// This is not part of `npm run build`. It runs when the images change, and the
// output is committed, because a build that reaches the network is a build that
// fails on a plane.
//
//   node scripts/optimise-images.mjs
import { mkdirSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, '.imgtmp')
const OUT = path.join(ROOT, 'public', 'images')

// 1600 wide covers the largest slot on the page (a full width hero on a 2x
// display at the container's 1160px), with nothing left over for a file to
// carry around.
const WIDTH = 1600
const QUALITY = 78

mkdirSync(OUT, { recursive: true })

const sources = readdirSync(SRC).filter((f) => f.endsWith('.jpg'))

if (!sources.length) {
  console.error(`no source images in ${SRC}`)
  process.exit(1)
}

let total = 0
for (const file of sources) {
  const out = path.join(OUT, file)
  const info = await sharp(path.join(SRC, file))
    .rotate()
    .resize({ width: WIDTH, withoutEnlargement: true })
    // Progressive, because these are large images below the fold on a long
    // page and a progressive JPEG gives the browser something to paint early.
    .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
    .toFile(out)
  total += info.size
  console.log(`${file}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)}KB`)
}

console.log(`\n${sources.length} images, ${(total / 1024).toFixed(0)}KB total`)
