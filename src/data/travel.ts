import type { Lang, Local } from '../lib/contract'
import { walks } from './info'

const t = (de: string, en: string, nl: string, da: string): Local => ({ de, en, nl, da })
export const labels = {
  lead: t(
    'Entdecke {n} Ausflüge ab Haus Aquamarin und merke dir deine Lieblingsorte.',
    'Explore {n} outings from Haus Aquamarin and save your favourite places.',
    'Ontdek {n} uitstapjes vanuit Haus Aquamarin en bewaar je favoriete plekjes.',
    'Find {n} udflugter fra Haus Aquamarin, og gem dine yndlingssteder.',
  ),
  previousFilter: t(
    'Vorherige Kategorien',
    'Previous categories',
    'Vorige categorieën',
    'Forrige kategorier',
  ),
  nextFilter: t('Weitere Kategorien', 'More categories', 'Meer categorieën', 'Flere kategorier'),
  prevPlace: t('Vorheriger Ausflug', 'Previous outing', 'Vorig uitstapje', 'Forrige udflugt'),
  nextPlace: t('Nächster Ausflug', 'Next outing', 'Volgend uitstapje', 'Næste udflugt'),
  map: t('Karte', 'Map', 'Kaart', 'Kort'),
  list: t('Liste', 'List', 'Lijst', 'Liste'),
  trip: t('Meine Reise', 'My trip', 'Mijn reis', 'Min rejse'),
  group: t('Ausflüge planen', 'Plan your outings', 'Plan je uitstapjes', 'Planlæg dine ture'),
  route: t('Wege ab Haus', 'From the house', 'Vanaf het huis', 'Fra huset'),
  tips: t('Sechs Tipps für Büsum', 'Six tips for Büsum', 'Zes tips voor Büsum', 'Seks tips til Büsum'),
  filter: t('Ausflüge filtern', 'Filter outings', 'Uitstapjes filteren', 'Filtrer ture'),
  fit: t('Übersicht', 'Overview', 'Overzicht', 'Oversigt'),
  more: t('Vergrößern', 'Zoom in', 'Inzoomen', 'Zoom ind'),
  less: t('Verkleinern', 'Zoom out', 'Uitzoomen', 'Zoom ud'),
  coast: t('Nordsee', 'North Sea', 'Noordzee', 'Nordsøen'),
  harbour: t('Hafen', 'Harbour', 'Haven', 'Havn'),
  mapTitle: t('Büsum und Umgebung', 'Büsum and the coast', 'Büsum en omgeving', 'Büsum og omegn'),
  hint: t(
    'Fahr mit der Maus über eine Zahl oder tippe sie an, um die Ziele zu sehen. Verschiebe die Karte mit der Maus oder den Pfeiltasten. Zoome mit zwei Fingern oder mit + und −.',
    'Hover over a number or tap it to see the places there. Drag the map or use the arrow keys. Pinch or use + and − to zoom.',
    'Beweeg je muis over een getal of tik erop om de plekken te bekijken. Sleep de kaart of gebruik de pijltjestoetsen. Zoom met twee vingers of met + en −.',
    'Hold musen over et tal, eller tryk på det for at se stederne. Træk i kortet eller brug piletasterne. Zoom med to fingre eller med + og −.',
  ),
  choose: t('Ziele an dieser Stelle', 'Places here', 'Plekken hier', 'Steder her'),
  show: t('Auf Karte zeigen', 'Show on map', 'Toon op de kaart', 'Vis på kort'),
  add: t('Merken', 'Save', 'Bewaren', 'Gem'),
  saved: t('Gemerkt', 'Saved', 'Bewaard', 'Gemt'),
  remove: t('Entfernen', 'Remove', 'Verwijderen', 'Fjern'),
  empty: t(
    'Noch kein Ausflug gemerkt. Wähle auf der Karte oder in der Liste „Merken“.',
    'No saved outings yet. Choose “Save” on the map or in the list.',
    'Je hebt nog geen uitstapjes bewaard. Kies ‘Bewaren’ op de kaart of in de lijst.',
    'Du har ikke gemt nogen ture endnu. Vælg “Gem” på kortet eller i listen.',
  ),
  savedHere: t(
    'Gemerkt in diesem Browser-Tab',
    'Saved in this browser tab',
    'Bewaard in dit browsertabblad',
    'Gemt i denne browserfane',
  ),
  blocked: t(
    'Dein Browser blockiert das Speichern. Gemerkte Orte bleiben nur bis zum nächsten Seitenwechsel erhalten.',
    'Your browser blocks storage. Saved places will be lost when you leave this page.',
    'Je browser blokkeert opslag. Je bewaarde plekken verdwijnen zodra je deze pagina verlaat.',
    'Din browser blokerer lagring. Dine gemte steder forsvinder, når du forlader siden.',
  ),
  presenter: t('Zum Anbieter', 'Visit website', 'Naar de website', 'Besøg hjemmesiden'),
  air: t('Luftlinie', 'straight line', 'hemelsbreed', 'i luftlinje'),
  walk: t('zu Fuß', 'on foot', 'lopen', 'til fods'),
  drive: t('Mit dem Auto', 'By car', 'Met de auto', 'I bil'),
  driveNote: t(
    'Strecken und Fahrzeiten sind Richtwerte. Plane bei starkem Verkehr mehr Zeit ein.',
    'Driving distances and times are estimates. Allow extra time in heavy traffic.',
    'Afstanden en rijtijden zijn schattingen. Houd bij drukte rekening met extra reistijd.',
    'Afstande og køretider er vejledende. Beregn ekstra tid ved tæt trafik.',
  ),
  approx: t('ca.', 'approx.', 'ca.', 'ca.'),
  guideNote: t(
    'Zur Orientierung. Bei Schiffstouren zeigt die Karte den Abfahrtshafen. Prüfe Termine und Treffpunkt vor dem Ausflug.',
    'For orientation. Boat trips are marked at the departure port. Check dates and meeting points before setting off.',
    'Ter oriëntatie. Bij boottochten zie je de vertrekhaven. Controleer vooraf de tijden en het vertrekpunt.',
    'Til orientering. Ved sejlture viser kortet afgangshavnen. Tjek tider og mødested inden turen.',
  ),
  source: t('Kartendaten', 'Map data', 'Kaartgegevens', 'Kortdata'),
  booking: t(
    'Reisedaten und Wohnungen',
    'Dates and apartments',
    'Reisdata en appartementen',
    'Rejsedatoer og lejligheder',
  ),
  stay: t('Wohnungstipp', 'Apartment idea', 'Appartementtip', 'Forslag til feriebolig'),
  onward: t('Ziele entdecken', 'Explore places', 'Plekken ontdekken', 'Find udflugter'),
  count: t('Ausflüge', 'Outings', 'Uitstapjes', 'Ture'),
  arrival: t('Anreise planen', 'Plan your journey', 'Plan je reis', 'Planlæg rejsen'),
  homeIntro: t(
    'Hier beginnen deine Ausflüge. Wie lange brauchst du zum Strand oder zum Bahnhof?',
    'Start your outings here. How long is the walk to the beach or the station?',
    'Hier beginnen je uitstapjes. Hoelang loop je naar het strand of het station?',
    'Her begynder dine ture. Hvor langt er der til stranden eller stationen?',
  ),
}
export const filters = {
  all: t('Alle', 'All', 'Alle', 'Alle'),
  strand: t('Strand', 'Beach', 'Strand', 'Strand'),
  familie: t('Familie', 'Family', 'Gezin', 'Familie'),
  hund: t('Mit Hund', 'With a dog', 'Met de hond', 'Med hund'),
  regen: t('Bei Regen', 'Rainy days', 'Bij regen', 'I regnvejr'),
  wasser: t('Hafen & Watt', 'Harbour & mudflats', 'Haven en wad', 'Havn og vadehav'),
  region: t('Umgebung', 'Further afield', 'Omgeving', 'Omegn'),
}
export type Theme = Exclude<keyof typeof filters, 'all'>
const shortWalks = {
  dyke: walks[0],
  lagoon: walks[1],
  dog: walks[2],
  golf: [t('Adventure Golf', 'Adventure golf', 'Adventuregolf', 'Adventuregolf'), '500 m', 7],
  surf: [t('Wassersportschule', 'Water sports school', 'Watersportschool', 'Vandsportsskole'), '800 m', 11],
  bar: [t('360 Grad Bar', '360 Grad Bar', '360 Grad Bar', '360 Grad Bar'), '850 m', 12],
  park: [
    t('Kurpark Wohlfühlgarten', 'Wohlfühlgarten park', 'Park Wohlfühlgarten', 'Wohlfühlgarten park'),
    '1 100 m',
    15,
  ],
} satisfies Record<string, [Local, string, number]>
export const walkStops = {
  bakery: [
    t(
      'Bäckerwagen (saisonal)',
      'Bakery van (seasonal)',
      'Bakkerswagen (seizoensgebonden)',
      'Bagervogn (i sæsonen)',
    ),
    '270 m',
    4,
  ],
  restaurant: [
    t('Restaurant Deichperle', 'Deichperle restaurant', 'Restaurant Deichperle', 'Restaurant Deichperle'),
    '300 m',
    4,
  ],
  dyke: shortWalks.dyke,
  lagoon: shortWalks.lagoon,
  golf: shortWalks.golf,
  surf: shortWalks.surf,
  bar: shortWalks.bar,
  dog: shortWalks.dog,
  edekaNorth: walks[3],
  climbing: [
    t(
      'Kletterspielplatz auf der Watt’n Insel',
      'Climbing playground on Watt’n Insel',
      'Klimspeeltuin op Watt’n Insel',
      'Klatrelegeplads på Watt’n Insel',
    ),
    '1 000 m',
    14,
  ],
  park: shortWalks.park,
  health: [t('Gesundheitszentrum', 'Health centre', 'Gezondheidscentrum', 'Sundhedscenter'), '1 400 m', 19],
  centre: walks[4],
  station: walks[5],
  edekaEast: [
    t(
      'EDEKA Heider Straße',
      'EDEKA on Heider Straße',
      'EDEKA aan de Heider Straße',
      'EDEKA på Heider Straße',
    ),
    '2 400 m',
    32,
  ],
  airfield: [
    t('Flugplatz Heide/Büsum', 'Heide/Büsum airfield', 'Vliegveld Heide/Büsum', 'Heide/Büsum flyveplads'),
    '4 300 m',
    58,
  ],
} satisfies Record<string, [Local, string, number]>
export const walking = Object.values(walkStops)
export const driving = [
  [walkStops.health[0], 1500, 4],
  [walkStops.centre[0], 2200, 6],
  [walkStops.edekaEast[0], 2500, 6],
  [walkStops.airfield[0], 4500, 6],
  [
    t('Golfplatz Warwerort', 'Warwerort golf course', 'Golfbaan Warwerort', 'Golfbanen i Warwerort'),
    8500,
    10,
  ],
  [t('Flughafen Hamburg', 'Hamburg Airport', 'Luchthaven Hamburg', 'Hamborg Lufthavn'), 121000, 79],
] satisfies [Local, number, number][]

export type Place = {
  id: string
  title: Local
  tip: Local
  location: string
  lat: number
  lon: number
  tags: Theme[]
  link: string
  walk?: keyof typeof shortWalks
}
export function distance(place: Place, lang: Lang) {
  if (place.walk) {
    const [, metres, mins] = shortWalks[place.walk]
    return labels.approx[lang] + ' ' + metres + ' · ' + mins + ' min ' + labels.walk[lang]
  }
  // Local equirectangular approximation, rounded to the nearest 100 m.
  const dy = (place.lat - 54.1376163) * 111.195
  const dx = (place.lon - 8.8448759) * 111.195 * Math.cos(((place.lat + 54.1376163) * Math.PI) / 360)
  return (
    labels.approx[lang] +
    ' ' +
    Math.hypot(dx, dy).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) +
    ' km ' +
    labels.air[lang]
  )
}

const buesum = 'https://www.buesum.de/'
const coast = buesum + 'buesum-erleben/strand'
const boats = 'https://www.adler-eils.de/schiffstouren/'
const pool = buesum + 'meerzeit'
const lagoon = { location: 'Perlebucht', lat: 54.1333273, lon: 8.837986 }
const pier = { location: 'Fischerkai', lat: 54.127418, lon: 8.8610315 }
const wave = { location: 'Südstrand 9', lat: 54.1280844, lon: 8.856912 }
const dyke = { location: 'Büsum', lat: 54.1373496, lon: 8.8403156 }
export const places: Place[] = [
  {
    id: 'lagune',
    ...lagoon,
    walk: 'lagoon',
    tags: ['strand', 'familie'],
    link: buesum + 'buesum-erleben/poi/familienlagune-perlebucht',
    title: t(
      'Familienlagune Perlebucht',
      'Perlebucht family lagoon',
      'Familielagune Perlebucht',
      'Familielagunen Perlebucht',
    ),
    tip: t(
      'Fünf Minuten bis zum Zugang. Auf der Watt’n Insel könnt ihr im Sommer auch bei Ebbe baden. Denk an die Gästekarte.',
      'It’s five minutes to the entrance. In summer, you can swim on Watt’n Insel even at low tide. Bring your guest card.',
      'Vijf minuten tot de ingang. Op Watt’n Insel kun je ’s zomers ook bij eb zwemmen. Neem je gastenkaart mee.',
      'Fem minutter til indgangen. På Watt’n Insel kan I bade om sommeren, også ved lavvande. Husk gæstekortet.',
    ),
  },
  {
    id: 'hundestrand',
    location: 'Aufgang 14',
    lat: 54.1378744,
    lon: 8.8366834,
    walk: 'dog',
    tags: ['hund', 'strand'],
    link: buesum + 'urlaub-planen/urlaub-mit-hund',
    title: t('Hundestrand Nord', 'North dog beach', 'Hondenstrand Noord', 'Den nordlige hundestrand'),
    tip: t(
      'Nimm die Treppe hinter der Buhne. Hier darf dein Hund mit ins Wasser, auch beim Baden an der Leine.',
      'Take the steps behind the breakwater. Your dog can join you in the water here. Keep the lead on, even for a swim.',
      'Neem de trap achter de golfbreker. Hier mag je hond mee het water in. Houd hem ook tijdens het zwemmen aangelijnd.',
      'Tag trappen bag stenhøfden. Her må hunden komme med i vandet. Hold den i snor, også når den bader.',
    ),
  },
  {
    id: 'golf',
    location: 'Büsum',
    lat: 54.1415273,
    lon: 8.8444184,
    walk: 'golf',
    tags: ['familie'],
    link: 'https://www.adventuregolf-buesum.de/',
    title: t(
      'Family Fairway · Adventure Golf',
      'Family Fairway adventure golf',
      'Family Fairway adventuregolf',
      'Family Fairway adventuregolf',
    ),
    tip: t(
      'Wer braucht die wenigsten Schläge? Spielt euch auf 18 Bahnen durch eine kleine Küstenlandschaft.',
      'Who can finish in the fewest strokes? Play 18 holes across a miniature coastal landscape.',
      'Wie haalt de laagste score? Speel 18 holes in een kustlandschap in het klein.',
      'Hvem bruger færrest slag? Spil jer gennem et lille kystlandskab på 18 baner.',
    ),
  },
  {
    id: 'wassersport',
    location: 'Perlebucht',
    lat: 54.1337312,
    lon: 8.8374053,
    walk: 'surf',
    tags: ['strand'],
    link: 'https://www.wassersport-buesum.de/',
    title: t('Wassersport Büsum', 'Water sports in Büsum', 'Watersport in Büsum', 'Vandsport i Büsum'),
    tip: t(
      'Erst mal aufs Brett? Frag die Schule an der Lagune nach einem Einstiegskurs im Windsurfen oder Stand-up-Paddeln.',
      'First time on a board? Ask the lagoon school about beginner windsurfing or paddleboarding lessons.',
      'Voor het eerst op een plank? Vraag de school bij de lagune naar een beginnersles windsurfen of suppen.',
      'Første gang på et bræt? Spørg skolen ved lagunen om begynderkurser i windsurfing eller paddleboarding.',
    ),
  },
  {
    id: 'strandkorb',
    ...lagoon,
    tags: ['strand'],
    link: coast + '/strandkoerbe',
    title: t(
      'Ein Tag im Strandkorb',
      'A day in a beach chair',
      'Een dag in een strandkorf',
      'En dag i en strandkurv',
    ),
    tip: t(
      'Such dir vorab einen Strandabschnitt aus. Mit Hund kommt ein Strandkorb am Hundestrand infrage.',
      'Choose your stretch of beach first. Bringing a dog? Pick a beach chair on a designated dog beach.',
      'Kies vooraf je stukje strand. Gaat de hond mee? Kies dan een strandkorf op het hondenstrand.',
      'Vælg først, hvor du vil sidde. Er hunden med, så vælg en strandkurv på hundestranden.',
    ),
  },
  {
    id: 'schlafstrandkorb',
    ...lagoon,
    tags: ['strand'],
    link: coast + '/schlafstrandkorb',
    title: t(
      'Schlafen im Strandkorb',
      'A night in a beach chair',
      'Slapen in een strandkorf',
      'Overnat i en strandkurv',
    ),
    tip: t(
      'Für eine Nacht am Meer kannst du auf der Watt’n Insel einen geschlossenen Schlafstrandkorb separat reservieren.',
      'For a night by the sea, book an enclosed sleeping beach chair separately on Watt’n Insel.',
      'Voor een nacht aan zee kun je op Watt’n Insel apart een afsluitbare slaapstrandkorf reserveren.',
      'Vil du sove lige ved havet? Du kan reservere en lukket sovekurv på Watt’n Insel separat.',
    ),
  },
  {
    id: 'watt-alle',
    ...lagoon,
    tags: ['familie', 'wasser'],
    link: buesum + 'buesum-erleben/wattenmeer/wattfuehrungen',
    title: t('Watt für alle', 'Mudflats for everyone', 'Wadlopen voor iedereen', 'Vadehavet for alle'),
    tip: t(
      'Schaut nach einer geführten Tour ab der Perlebucht. Klärt bei der Buchung, ob die Strecke für euch passt.',
      'Look for a guided walk from Perlebucht. Ask whether the route suits your group when booking.',
      'Zoek een wadlooptocht met gids vanaf de Perlebucht. Vraag bij de boeking of het traject bij jullie past.',
      'Se efter en guidet tur fra Perlebucht. Spørg ved tilmelding, om ruten passer til jer.',
    ),
  },
  {
    id: 'rad',
    ...dyke,
    tags: ['strand', 'familie'],
    link: buesum + 'buesum-erleben/fuehrungen',
    title: t('Mit dem Rad am Deich', 'Cycling by the dyke', 'Fietsen langs de dijk', 'På cykel langs diget'),
    tip: t(
      'Starte am Haus und folge den ausgeschilderten Radwegen. Auf die Watt’n Insel geht es zu Fuß weiter.',
      'Set off from the house and follow the cycle signs. Continue on foot if you visit Watt’n Insel.',
      'Vertrek vanaf het huis en volg de fietsbordjes. Naar Watt’n Insel ga je te voet verder.',
      'Start ved huset, og følg de skiltede cykelruter. Fortsæt til fods, hvis du vil ud på Watt’n Insel.',
    ),
  },
  {
    id: 'abend',
    ...dyke,
    walk: 'dyke',
    tags: ['hund', 'strand'],
    link: buesum + 'urlaub-planen/urlaub-mit-hund',
    title: t(
      'Sonnenuntergang am Deich',
      'Sunset on the dyke',
      'Zonsondergang op de dijk',
      'Solnedgang på diget',
    ),
    tip: t(
      'Für einen Abendspaziergang bleib oben auf dem Deich. Dein Hund darf dort das ganze Jahr an der Leine mit.',
      'For an evening walk, stay on top of the dyke. Dogs on leads are welcome there all year.',
      'Blijf voor een avondwandeling boven op de dijk. Je hond mag hier het hele jaar aangelijnd mee.',
      'Gå en aftentur på toppen af diget. Hunden må komme med i snor hele året.',
    ),
  },
  {
    id: 'promenade',
    location: 'Büsum',
    lat: 54.1303625,
    lon: 8.8480912,
    tags: ['strand', 'familie'],
    link: coast,
    title: t(
      'Ein Eis an der Promenade',
      'Ice cream on the promenade',
      'Een ijsje op de promenade',
      'En is på promenaden',
    ),
    tip: t(
      'Nimm von der Perlebucht die Promenade Richtung Hafen. Unterwegs bleibt Zeit für ein Eis und einen Blick aufs Watt.',
      'Follow the promenade from Perlebucht towards the harbour. Stop for an ice cream overlooking the mudflats.',
      'Loop vanaf de Perlebucht over de promenade naar de haven. Neem onderweg een ijsje met uitzicht op het wad.',
      'Følg promenaden fra Perlebucht mod havnen. Hold en ispause med udsigt over vaden.',
    ),
  },
  {
    id: 'meerzeit',
    ...wave,
    tags: ['regen', 'familie'],
    link: pool,
    title: t('Meerzeit Wellenbad', 'Meerzeit wave pool', 'Golfslagbad Meerzeit', 'Meerzeit bølgebad'),
    tip: t(
      'Rutsche und Spielkutter für die Kleinen, Wellen für die Großen. Prüfe vorab, ob das Bad geöffnet ist.',
      'A slide and a play boat for little ones, waves for older swimmers. Check opening hours before you go.',
      'Een glijbaan en een speelboot voor de kleintjes, golven voor de groteren. Kijk vooraf of het bad open is.',
      'Rutsjebane og legekutter til de små, bølger til de store. Tjek åbningstiderne på forhånd.',
    ),
  },
  {
    id: 'sauna',
    ...wave,
    tags: ['regen'],
    link: pool,
    title: t('Sauna mit Meerblick', 'Sauna with a sea view', 'Sauna met zeezicht', 'Sauna med havudsigt'),
    tip: t(
      'Nach einem windigen Tag am Strand kannst du dich im Spa der Meerzeit wieder aufwärmen.',
      'After a windy day on the beach, warm up at the Meerzeit spa.',
      'Na een winderige stranddag warm je weer op in de spa van Meerzeit.',
      'Efter en blæsende dag på stranden kan du få varmen i spaen i Meerzeit.',
    ),
  },
  {
    id: 'wattwanderung',
    location: 'Leuchtturm',
    lat: 54.1268724,
    lon: 8.8576431,
    tags: ['wasser', 'familie'],
    link: 'https://www.schutzstation-wattenmeer.de/unsere-stationen/buesum/veranstaltungen-watt-erleben/',
    title: t(
      'Mit der Schutzstation ins Watt',
      'A guided mudflat walk',
      'Met een gids het wad op',
      'Med guide ud på vaden',
    ),
    tip: t(
      'Viele Touren starten auf dem Deich am Leuchtturm. Prüfe den Treffpunkt deiner Führung, er kann abweichen.',
      'Many walks start on the dyke by the lighthouse. Check the meeting point for your tour as it can vary.',
      'Veel tochten starten op de dijk bij de vuurtoren. Controleer het vertrekpunt van je wandeling, dat kan verschillen.',
      'Mange ture starter på diget ved fyrtårnet. Tjek mødestedet for din tur, da det kan variere.',
    ),
  },
  {
    id: 'hafen',
    location: 'Büsum',
    lat: 54.1276317,
    lon: 8.8580623,
    tags: ['wasser', 'familie'],
    link: buesum + 'buesum-erleben/kultur-und-sehenswertes',
    title: t(
      'Museumshafen und Leuchtturm',
      'Museum harbour and lighthouse',
      'Museumhaven en vuurtoren',
      'Museumshavn og fyrtårn',
    ),
    tip: t(
      'Vom Museumshafen geht es zu Fuß zum rot-weißen Leuchtturm. Auf dem Rückweg lohnt ein Abstecher in die Altstadt.',
      'Walk from the museum harbour to the red and white lighthouse. Take a detour through the old town on the way back.',
      'Wandel van de museumhaven naar de rood-witte vuurtoren. Loop op de terugweg door de oude stad.',
      'Gå fra museumshavnen til det rød-hvide fyrtårn. Tag en omvej gennem den gamle bydel på vejen hjem.',
    ),
  },
  {
    id: 'fischbroetchen',
    location: 'Ankerplatz',
    lat: 54.1271162,
    lon: 8.8596153,
    tags: ['wasser'],
    link: buesum + 'buesum-erleben/kultur-und-sehenswertes',
    title: t(
      'Fischbrötchen am Hafen',
      'Fish rolls by the harbour',
      'Een broodje vis aan de haven',
      'En bid brød med fisk ved havnen',
    ),
    tip: t(
      'Mach am Ankerplatz eine Pause. Zum Hafenbummel passt ein Brötchen mit Nordseekrabben.',
      'Stop for a break at Ankerplatz. Try a roll with North Sea shrimp on your harbour walk.',
      'Pauzeer aan de Ankerplatz voor een broodje met Noordzeegarnalen tijdens je havenwandeling.',
      'Hold pause ved Ankerplatz, og prøv et rundstykke med hesterejer på turen langs havnen.',
    ),
  },
  {
    id: 'fangfahrt',
    ...pier,
    tags: ['wasser', 'familie'],
    link: boats + 'fangfahrt.html',
    title: t('Auf Fangfahrt', 'A fishing trip', 'Mee op visvangst', 'Med på fisketur'),
    tip: t(
      'Schau an Bord zu, wie das kleine Krabbennetz eingeholt wird. Was darin landet, erklärt dir die Crew.',
      'Watch the crew haul in a small shrimp net and explain what they’ve caught.',
      'Kijk hoe de bemanning het kleine garnalennet binnenhaalt en hoor wat er gevangen is.',
      'Se besætningen hale det lille rejenet ind og fortælle om fangsten.',
    ),
  },
  {
    id: 'seehundsbank',
    ...pier,
    tags: ['wasser', 'familie'],
    link: boats + 'seehundsb%C3%A4nke.html',
    title: t('Zur Seehundsbank', 'A boat trip to the seals', 'Naar de zeehondenbank', 'Ud til sælbanken'),
    tip: t(
      'Nimm ein Fernglas mit an Bord. Mit etwas Glück siehst du Seehunde auf der Sandbank ruhen.',
      'Pack binoculars for the boat trip. With a bit of luck you’ll see seals resting on a sandbank.',
      'Neem een verrekijker mee aan boord. Met wat geluk zie je zeehonden op de zandbank rusten.',
      'Tag kikkerten med om bord. Med lidt held kan du se sælerne hvile på sandbanken.',
    ),
  },
  {
    id: 'museum',
    location: 'Am Fischereihafen 19',
    lat: 54.1275437,
    lon: 8.8635206,
    tags: ['regen', 'familie', 'wasser'],
    link: buesum + 'buesum-erleben/poi/museum-am-meer',
    title: t(
      'museum am meer & Aquarium',
      'museum am meer and aquarium',
      'museum am meer en aquarium',
      'museum am meer og akvariet',
    ),
    tip: t(
      'Steig im Museum ins Ruderhaus und entdecke die Geschichte der Krabbenfischerei. Das Aquarium liegt im selben Haus.',
      'Step into the wheelhouse and explore the history of shrimp fishing. The aquarium is in the same building.',
      'Stap de stuurhut in en ontdek de geschiedenis van de garnalenvisserij. Het aquarium zit in hetzelfde gebouw.',
      'Træd ind i styrehuset og hør om rejefiskeriets historie. Akvariet ligger i samme bygning.',
    ),
  },
  {
    id: 'helgoland',
    location: 'Alte Hafeninsel',
    lat: 54.1258582,
    lon: 8.8598048,
    tags: ['wasser'],
    link: boats + 'helgoland/',
    title: t(
      'Tagesausflug nach Helgoland',
      'A day on Heligoland',
      'Een dag naar Helgoland',
      'En dag på Helgoland',
    ),
    tip: t(
      'Plane Hin- und Rückfahrt zusammen. Auf Helgoland bleibt dann Zeit für den Klippenrandweg und die Lange Anna.',
      'Plan both sailings together to leave time for the cliff path and the Lange Anna sea stack on Heligoland.',
      'Plan de heen- en terugvaart samen. Dan heb je op Helgoland tijd voor het klifpad en de rots Lange Anna.',
      'Planlæg ud- og hjemrejsen sammen, så der er tid til stien langs klipperne og klippen Lange Anna på Helgoland.',
    ),
  },
  {
    id: 'phaenomania',
    location: 'Dr.-Martin-Bahr-Straße 7',
    lat: 54.12857,
    lon: 8.86969,
    tags: ['familie', 'regen'],
    link: 'https://www.phaenomania-buesum.de/',
    title: t('Phänomania Büsum', 'Phänomania Büsum', 'Phänomania Büsum', 'Phänomania Büsum'),
    tip: t(
      'Wie lässt sich ein Auto mit einer Hand heben? Probiert die Experimente selbst aus. Die Öffnungszeiten sind saisonabhängig.',
      'How do you lift a car with one hand? Try the experiments for yourself. Hours vary by season.',
      'Hoe til je met één hand een auto op? Probeer de experimenten zelf uit. De openingstijden verschillen per seizoen.',
      'Hvordan løfter man en bil med én hånd? Prøv selv forsøgene. Åbningstiderne afhænger af sæsonen.',
    ),
  },
  {
    id: 'nordseering',
    location: 'Segeltörn 1',
    lat: 54.1271052,
    lon: 8.8716477,
    tags: ['familie'],
    link: 'https://www.nordseering.de/',
    title: t(
      'Kartbahn Nordseering',
      'Nordseering go-karts',
      'Kartbaan Nordseering',
      'Nordseering gokartbane',
    ),
    tip: t(
      'Lust auf ein paar Runden an der frischen Luft? Prüfe die Altersgrenzen und sichere dir vorab einen Termin.',
      'Fancy a few laps outdoors? Check the age limits and reserve a time slot in advance.',
      'Zin in een paar rondjes in de buitenlucht? Controleer de leeftijdsgrenzen en reserveer vooraf een tijdstip.',
      'Klar til et par omgange under åben himmel? Tjek aldersgrænserne, og bestil tid på forhånd.',
    ),
  },
  {
    id: 'kronenloch',
    location: 'Speicherkoog',
    lat: 54.0923095,
    lon: 8.9623117,
    tags: ['region'],
    link: 'https://www.echt-dithmarschen.de/typisch/poi/beobachtungshuette-am-kronenloch-meldorfer-hafen',
    title: t(
      'Vögel am Kronenloch',
      'Birdwatching at Kronenloch',
      'Vogels bij het Kronenloch',
      'Fugle ved Kronenloch',
    ),
    tip: t(
      'Bring ein Fernglas zur Beobachtungshütte am Meldorfer Hafen mit. Welche Vögel du siehst, hängt von der Jahreszeit ab.',
      'Take binoculars to the bird hide near Meldorf harbour. The birds you’ll see depend on the season.',
      'Neem een verrekijker mee naar de kijkhut bij de haven van Meldorf. Welke vogels je ziet, verschilt per seizoen.',
      'Tag kikkerten med til fugleskjulet ved Meldorfs havn. Hvilke fugle du ser, afhænger af årstiden.',
    ),
  },
  {
    id: 'kohlosseum',
    location: 'Wesselburen',
    lat: 54.2052997,
    lon: 8.932442,
    tags: ['region', 'regen'],
    link: 'https://www.kohlosseum.de/',
    title: t('KOHLosseum', 'KOHLosseum', 'KOHLosseum', 'KOHLosseum'),
    tip: t(
      'Wie wird aus Kohl Sauerkraut? Schau vor dem Besuch nach den Vorführungen in der Krautwerkstatt.',
      'How does cabbage turn into sauerkraut? Look up demonstration times at the workshop before you go.',
      'Hoe wordt kool zuurkool? Bekijk vooraf de tijden van de demonstraties in de werkplaats.',
      'Hvordan bliver kål til surkål? Tjek, hvornår værkstedet viser, hvordan det foregår.',
    ),
  },
  {
    id: 'seehundstation',
    location: 'Friedrichskoog',
    lat: 54.0010419,
    lon: 8.8758812,
    tags: ['region', 'familie'],
    link: 'https://www.seehundstation-friedrichskoog.de/',
    title: t(
      'Seehundstation Friedrichskoog',
      'Friedrichskoog seal centre',
      'Zeehondenopvang Friedrichskoog',
      'Sælstationen i Friedrichskoog',
    ),
    tip: t(
      'Erfahrt, wie verwaiste Jungtiere aufgezogen werden. Die Fahrt um die Meldorfer Bucht ist deutlich länger als die Luftlinie.',
      'Learn how orphaned seals are raised. The drive around Meldorf Bay is much longer than the straight-line distance.',
      'Ontdek hoe jonge zeehonden worden opgevangen. De rit rond de Meldorfer Bucht is veel langer dan de afstand hemelsbreed.',
      'Hør, hvordan forældreløse sælunger bliver passet. Køreturen rundt om Meldorfer Bucht er langt længere end afstanden i luftlinje.',
    ),
  },
  {
    id: 'landesmuseum',
    location: 'Meldorf',
    lat: 54.0914354,
    lon: 9.0739479,
    tags: ['region', 'regen'],
    link: 'https://www.landesmuseum-dithmarschen.de/',
    title: t(
      'Dithmarscher Landesmuseum',
      'Dithmarschen regional museum',
      'Streekmuseum Dithmarschen',
      'Dithmarschens egnsmuseum',
    ),
    tip: t(
      'Das Museum in Meldorf erzählt, wie die Menschen in Dithmarschen lebten, von der Bauernrepublik bis ins 20. Jahrhundert.',
      'Discover daily life in Dithmarschen from the farmers’ republic to the 20th century at this museum in Meldorf.',
      'In Meldorf ontdek je hoe de mensen in Dithmarschen leefden, van de boerenrepubliek tot in de twintigste eeuw.',
      'På museet i Meldorf kan du følge livet i Dithmarschen fra bonderepublikken til det 20. århundrede.',
    ),
  },
]
