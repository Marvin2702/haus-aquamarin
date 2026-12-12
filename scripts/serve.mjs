import { readFileSync } from 'node:fs'
const staging = readFileSync('dist/client/robots.txt', 'utf8').includes('Disallow: /\n')
if (staging !== (process.env.PUBLIC_STAGING !== 'false'))
  throw Error('PUBLIC_STAGING differs between build and runtime')
if (!staging && process.env.INVENTORY === 'fixture') throw Error('Recorded data are for previews only')
if (!staging && !process.env.BOOKING_ORIGIN) throw Error('Set BOOKING_ORIGIN before serving public pages')
if (process.argv.includes('--fixture')) {
  if (!staging) throw Error('Preview build required')
  Object.assign(process.env, {
    HOST: '127.0.0.1',
    PORT: '4322',
    INVENTORY: 'fixture',
    FIXTURE_NOW: '2026-12-09T12:00:00+01:00',
    CONTACT_ENABLED: 'false',
    BOOKING_ORIGIN: 'http://127.0.0.1:4322',
    SIMULATION_DB: '.data/fixture.sqlite',
    METRICS_DB: '.data/fixture-metrics.sqlite',
  })
}
process.env.HOST ||= '127.0.0.1'
process.env.PORT ||= '4321'
await import('../dist/server/entry.mjs')
