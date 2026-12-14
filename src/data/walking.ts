import { places, walkStops } from './travel'
import { cartography as map } from './travelMap'

type Stop = keyof typeof walkStops
type Point = { lat: number; lon: number }
function place(id: string): Point {
  const match = places.find((p) => p.id === id)
  if (!match) throw new Error('Missing place: ' + id)
  return match
}

// Access points and buildings, distinct from the visitor attraction itself.
// See docs/Reise.md for the OSM references. Keep walking times independent of the projection.
const locations: Record<Stop, Point> = {
  bakery: { lat: 54.1379551, lon: 8.8480818 },
  restaurant: { lat: 54.1361726, lon: 8.843735 },
  dyke: place('abend'),
  lagoon: { lat: 54.1359074, lon: 8.842879 },
  golf: place('golf'),
  surf: place('wassersport'),
  bar: { lat: 54.1337378, lon: 8.8371491 },
  dog: place('hundestrand'),
  edekaNorth: { lat: 54.132501, lon: 8.8502341 },
  climbing: { lat: 54.1327662, lon: 8.8397227 },
  park: { lat: 54.131145, lon: 8.8468801 },
  health: { lat: 54.131555, lon: 8.8560691 },
  centre: { lat: 54.1306263, lon: 8.86044 },
  station: { lat: 54.1340186, lon: 8.8675385 },
  edekaEast: { lat: 54.1382121, lon: 8.8734773 },
  airfield: { lat: 54.1534884, lon: 8.8952284 },
}
export const groups = [
  {
    limit: 15,
    initial: 'lagoon',
    title: { de: 'Bis 15 Min.', en: 'Up to 15 min', nl: 'Tot 15 min', da: 'Op til 15 min' },
  },
  {
    limit: 30,
    initial: 'station',
    title: { de: '16–30 Min.', en: '16–30 min', nl: '16–30 min', da: '16–30 min' },
  },
  {
    limit: 60,
    initial: 'edekaEast',
    title: { de: '31–60 Min.', en: '31–60 min', nl: '31–60 min', da: '31–60 min' },
  },
] as const
const origin = map.originLatitude + ',' + map.originLongitude
export const stops = (Object.keys(walkStops) as Stop[]).map((id, index) => {
  const [name, metres, minutes] = walkStops[id]
  const { lat, lon } = locations[id]
  const x = Math.round((lon - map.originLongitude) * map.metresPerDegreeLongitude)
  const y = Math.round((map.originLatitude - lat) * map.metresPerDegreeLatitude)
  const group = groups.find((g) => minutes <= g.limit)
  if (!group) throw new Error('Missing walking group for ' + id)
  const query = new URLSearchParams({ api: '1', origin, destination: lat + ',' + lon, travelmode: 'walking' })
  return {
    id,
    index: index + 1,
    name,
    metres,
    minutes,
    x,
    y,
    limit: group.limit,
    href: 'https://www.google.com/maps/dir/?' + query,
  }
})
