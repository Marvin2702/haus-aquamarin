// node --import tsx scripts/photos.mjs --check [--live]
// node --import tsx scripts/photos.mjs [source-directory] regenerates the local variants.
import sharp from 'sharp'
import { mkdir, readdir, stat } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { join, basename } from 'node:path'
import { homes } from '../src/data/homes.ts'
import { langs, units } from '../src/lib/contract.ts'

const output = 'public/photos'
const check = process.argv[2] === '--check'
const live = check && process.argv.includes('--live')
const directory = process.argv[2] ?? '.work/marvin/public/images'
if (!check) await mkdir(output, { recursive: true })

assert.deepEqual(homes.map((h) => h.slug).sort(), Object.keys(units).sort())
assert.equal(new Set(homes.map((h) => h.id)).size, homes.length)
const expected = new Set()
for (const home of homes) {
  const { slug, photos, headline, description, beds, floor, access, outdoor, notes, amenities } = home
  assert.ok(photos.length >= 3, slug)
  for (const copy of [
    headline,
    description,
    beds,
    floor,
    access,
    outdoor,
    ...notes,
    ...amenities,
    ...photos.map((p) => p.alt),
  ]) {
    for (const lang of langs) assert.ok(copy[lang]?.trim(), slug + ' missing ' + lang)
  }
  if (live) {
    // Read only the public apartment HTML. The provider widgets are never executed.
    const response = await fetch('https://www.nordsee-buesum-fewo.de/' + slug, {
      signal: AbortSignal.timeout(12000),
    })
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.ok(html.includes('single-calendar/' + home.id + '"'), slug + ' calendar ID')
    assert.ok(html.includes('booking-tool/iframe/40536/' + home.id + '"'), slug + ' booking ID')
  }
  let total = 0
  for (const { src, small, width, height } of photos) {
    const key = basename(src, '.webp')
    assert.ok(key.startsWith(slug + '-'), 'Wrong apartment for ' + key)
    const input = join(directory, key + '.jpg')
    if (!check) {
      const dimensions = await sharp(input).metadata()
      assert.equal(dimensions.width, width, input)
      assert.equal(dimensions.height, height, input)
    }
    for (const [file, size, quality] of [
      [small, 720, 78],
      [src, width, 83],
    ]) {
      const name = basename(file)
      assert.equal(file, '/photos/' + name)
      assert.ok(!expected.has(name), name + ' used twice')
      expected.add(name)
      const path = join(output, name)
      if (!check) {
        // Preserve the full frame, including portrait shots. No crops.
        await sharp(input)
          .resize({ width: size, withoutEnlargement: true })
          .webp({ quality, effort: 5 })
          .toFile(path)
      }
      const { size: bytes } = await stat(path)
      const result = await sharp(path).metadata()
      assert.equal(result.format, 'webp', name)
      assert.equal(result.width, size, name)
      assert.equal(result.height, Math.round((height * size) / width), name)
      assert.ok(bytes <= (file === small ? 120 : 600) * 1024, 'Image too large ' + name)
      total += bytes
    }
  }
  console.log(home.name, home.id, photos.length, 'photos', total, 'bytes', live ? 'ID match' : '')
}
const files = (await readdir(output)).filter((name) => name.endsWith('.webp'))
assert.deepEqual(new Set(files), expected, 'Unexpected files in ' + output)
