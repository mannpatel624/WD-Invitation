// Put JPG/PNG files in /photos, run `npm run photos`, paste the printed lines into src/config/wedding.ts
import sharp from 'sharp'
import { readdirSync } from 'node:fs'
import { parse, join } from 'node:path'

const files = readdirSync('photos').filter((f) => /\.(jpe?g|png|webp|tiff?)$/i.test(f))
if (!files.length) console.log('No images found in /photos.')
for (const file of files) {
  const name = parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  let size
  for (const width of [800, 1600]) {
    size = await sharp(join('photos', file)).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(`public/images/${name}-${width}.webp`)
  }
  console.log(`photo('${name}', 'Describe this picture', ${size.width}, ${size.height}),`)
}
