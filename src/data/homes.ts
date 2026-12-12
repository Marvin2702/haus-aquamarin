import { units, type Home, type Local, type Photo } from '../lib/contract'
import { asset } from '../lib/routes'

// scripts/photos.mjs imports this file directly in Node, outside Astro.
const photoRoot = asset('/photos/')

// All dimensions refer to the full photograph. The small variant has the same framing at 720px wide.
const t = (de: string, en: string, nl: string, da: string): Local => ({ de, en, nl, da })
const photo = (name: string, alt: Local, width = 1600, height = 1200): Photo => ({
  src: photoRoot + name + '.webp',
  small: photoRoot + name + '-720.webp',
  alt,
  width,
  height,
})

const ground = t('Erdgeschoss', 'Ground floor', 'Begane grond', 'Stueetage')
const first = t('1. Obergeschoss', 'First floor', 'Eerste verdieping', '1. sal')
const groundAccess = t(
  'Alles auf einer Etage',
  'All on one level',
  'Alles op één verdieping',
  'Alt på én etage',
)
const stairs = t('Treppe einplanen', 'Expect stairs', 'Houd rekening met de trap', 'Regn med trapper')
const terrace = t(
  'Terrasse mit Gartenblick',
  'Terrace overlooking the garden',
  'Terras met uitzicht op de tuin',
  'Terrasse med udsigt til haven',
)
const familyBeds = t(
  'Doppelbett und Etagenbett',
  'Double bed and bunk bed',
  'Tweepersoonsbed en stapelbed',
  'Dobbeltseng og køjeseng',
)
const double = t(
  'Doppelbett mit zwei 90 cm breiten Matratzen',
  'Double bed with two 90 cm mattresses',
  'Tweepersoonsbed met twee matrassen van 90 cm',
  'Dobbeltseng med to madrasser på 90 cm',
)
const smallBath = t(
  'Kleines Duschbad mit Föhn',
  'Compact shower room with hairdryer',
  'Kleine badkamer met douche en föhn',
  'Lille badeværelse med bruser og hårtørrer',
)
const shower = t(
  'Duschbad mit Föhn',
  'Shower room with hairdryer',
  'Badkamer met douche en föhn',
  'Badeværelse med bruser og hårtørrer',
)
const bedding = t(
  'Kissen und Decken sind da. Bring Bezüge und Handtücher mit oder buche sie dazu.',
  'Pillows and duvets are provided. Bring your own bed linen and towels or add them to your stay.',
  'Kussens en dekbedden liggen klaar. Neem zelf beddengoed en handdoeken mee of boek ze erbij.',
  'Dyner og puder er klar. Tag selv sengetøj og håndklæder med, eller bestil dem hos os.',
)
const basics = [
  t(
    'Sitzmöbel im Freien während der Saison',
    'Outdoor seating in season',
    'Tuinmeubilair tijdens het seizoen',
    'Havemøbler i sæsonen',
  ),
  t(
    'Hunde sind willkommen. Melde sie bei der Buchung an.',
    'Dogs are welcome. Include them when you book.',
    'Honden zijn welkom. Geef ze op bij je boeking.',
    'Hunde er velkomne. Husk at tilføje dem ved booking.',
  ),
  t(
    'Kühlschrank mit Gefrierfach, Kaffeemaschine, Wasserkocher und Toaster',
    'Fridge with freezer compartment, coffee maker, kettle and toaster',
    'Koelkast met vriesvak, koffiezetapparaat, waterkoker en broodrooster',
    'Køleskab med frostboks, kaffemaskine, elkedel og brødrister',
  ),
  t(
    'Kostenloses WLAN, Sat-TV und Radio',
    'Free Wi-Fi, satellite TV and radio',
    'Gratis wifi, satelliet-tv en radio',
    'Gratis wi-fi, satellit-tv og radio',
  ),
  t(
    'Eigener kostenloser Stellplatz am Haus und abschließbare Fahrradgarage',
    'Free parking space by the house and a lockable bike garage',
    'Gratis eigen parkeerplaats bij het huis en een afsluitbare fietsenstalling',
    'Egen gratis p-plads ved huset og aflåst cykelgarage',
  ),
  t(
    'Gemeinsame Waschmaschine und Trockner mit Münzeinwurf',
    'Shared coin-operated washer and dryer',
    'Gedeelde wasmachine en droger met muntinworp',
    'Fælles vaskemaskine og tørretumbler med møntindkast',
  ),
]

const saphir: Home = {
  slug: 'saphir',
  ...units.saphir,
  area: 60,
  bedrooms: 2,
  beds: familyBeds,
  floor: ground,
  access: groundAccess,
  outdoor: terrace,
  headline: t(
    'Vom Wohnzimmer auf die Terrasse',
    'Step onto the terrace from the living room',
    'Vanuit de woonkamer zo het terras op',
    'Fra stuen lige ud på terrassen',
  ),
  description: t(
    'Nimm den ersten Kaffee gleich mit nach draußen. Durch die Glastür geht’s direkt auf deine Terrasse. Vom offenen Küchenbereich schaust du zum Tisch für vier am Fenster. Die Kinder haben ein eigenes Zimmer mit Etagenbett.',
    'Take your first coffee straight out through the glass doors onto your terrace. From the open kitchen you can see the table for four by the window. The children have their own room with bunk beds.',
    'Met je eerste kop koffie loop je door de glazen deur zo je eigen terras op. Vanuit de open keuken zie je de tafel voor vier bij het raam. De kinderen hebben een eigen kamer met stapelbed.',
    'Tag morgenkaffen med ud gennem glasdøren til din egen terrasse. Fra det åbne køkken kan du se bordet til fire ved vinduet. Børnene har deres eget værelse med køjeseng.',
  ),
  notes: [
    t(
      'Brauchst du einen stufenlosen Weg bis in die Wohnung? Frag Iris vorab nach der Höhe der Schwellen.',
      'Need step-free access to the apartment? Ask Iris about door thresholds before booking.',
      'Heb je drempelvrije toegang nodig? Vraag Iris vooraf naar de hoogte van de drempels.',
      'Har du brug for trinløs adgang til lejligheden? Spørg Iris om højden på dørtrinnene, inden du booker.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Induktionskochfeld, Backofen mit Mikrowellenfunktion und Geschirrspüler',
      'Induction hob, combination microwave oven and dishwasher',
      'Inductiekookplaat, combimagnetron en vaatwasser',
      'Induktionskogeplade, kombiovn med mikroovn og opvaskemaskine',
    ),
    double,
    smallBath,
    ...basics,
  ],
  photos: [
    photo(
      'saphir-living',
      t(
        'Wohnzimmer mit blauen Sesseln und Tür zur Terrasse',
        'Living room with blue armchairs and terrace doors',
        'Woonkamer met blauwe fauteuils en deuren naar het terras',
        'Stue med blå lænestole og terrassedør',
      ),
    ),
    photo(
      'saphir-open-living',
      t(
        'Vom Sofa zum Essplatz und zur offenen Küche',
        'View from the sofa to the dining area and open kitchen',
        'Zicht vanaf de bank op de eethoek en de open keuken',
        'Fra sofaen mod spisepladsen og det åbne køkken',
      ),
    ),
    photo(
      'saphir-garden-view',
      t(
        'Blick durch die Glastüren auf die Terrasse',
        'Terrace through the glass doors',
        'Uitzicht door de glazen deuren op het terras',
        'Kig gennem glasdørene til terrassen',
      ),
      1600,
      1067,
    ),
    photo(
      'saphir-bedroom',
      t(
        'Schlafzimmer mit Doppelbett und Sonnenuntergangsbild',
        'Double bedroom with a sunset picture',
        'Slaapkamer met tweepersoonsbed en een foto van de zonsondergang',
        'Soveværelse med dobbeltseng og et billede af solnedgangen',
      ),
    ),
    photo(
      'saphir-bunk-room',
      t(
        'Kinderzimmer mit Etagenbett aus Holz',
        'Children’s room with a wooden bunk bed',
        'Kinderkamer met houten stapelbed',
        'Børneværelse med køjeseng i træ',
      ),
      1600,
      2133,
    ),
    photo(
      'saphir-dining',
      t(
        'Essplatz am Fenster mit vier schwarzen Stühlen',
        'Dining table by the window with four black chairs',
        'Eettafel bij het raam met vier zwarte stoelen',
        'Spisebord ved vinduet med fire sorte stole',
      ),
    ),
    photo(
      'saphir-kitchen',
      t(
        'Backofen mit Mikrowellenfunktion in der Einbauküche',
        'Combination microwave oven in the fitted kitchen',
        'Combimagnetron in de inbouwkeuken',
        'Kombiovn med mikroovn i køkkenet',
      ),
      1600,
      2133,
    ),
    photo(
      'saphir-bathroom',
      t(
        'Blick vom Flur ins kleine Duschbad',
        'Hallway leading to the small shower room',
        'Vanuit de gang naar de kleine badkamer',
        'Fra gangen ind til det lille badeværelse',
      ),
      1600,
      2133,
    ),
  ],
}

const rubin: Home = {
  slug: 'rubin',
  ...units.rubin,
  area: 60,
  bedrooms: 2,
  beds: familyBeds,
  floor: ground,
  access: groundAccess,
  outdoor: terrace,
  headline: t(
    'Frühstück zwischen zwei Fenstern',
    'Breakfast between two windows',
    'Ontbijten tussen twee ramen',
    'Morgenmad mellem to vinduer',
  ),
  description: t(
    'Bring euer Lieblingsspiel mit! Am Küchentisch ist Platz für euch vier. Und wenn die Kinder in ihrem Etagenbett im eigenen Zimmer schlafen, könnt ihr es euch auf dem Sofa mit Blick auf die Terrasse gemütlich machen.',
    'Pack a favourite board game. The kitchen table seats all four of you. Once the children are tucked into their bunk beds next door, settle on the sofa overlooking the terrace.',
    'Neem jullie favoriete spel mee! Aan de keukentafel is plek voor vier. Zodra de kinderen in hun eigen kamer in het stapelbed liggen, kun je op de bank met uitzicht op het terras nog even napraten.',
    'Tag jeres yndlingsspil med! Der er plads til alle fire ved køkkenbordet. Når børnene er puttet i køjesengen på deres eget værelse, kan I slappe af i sofaen med udsigt til terrassen.',
  ),
  notes: [
    t(
      'Die Dusche hat einen niedrigen Einstieg. Wenn du auf einen stufenlosen Zugang angewiesen bist, frag Iris vorab nach den Maßen.',
      'The shower has a low threshold. If you need step-free access, ask Iris about the measurements before booking.',
      'De douche heeft een lage instap. Heb je een drempelvrije toegang nodig? Vraag Iris dan vooraf naar de afmetingen.',
      'Bruseren har en lav kant. Har du brug for trinløs adgang, så spørg Iris om målene på forhånd.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Cerankochfeld mit vier Kochzonen und Backofen',
      'Four-zone ceramic hob and oven',
      'Keramische kookplaat met vier zones en oven',
      'Keramisk kogeplade med fire zoner og ovn',
    ),
    t('Regendusche und Föhn', 'Rain shower and hairdryer', 'Regendouche en föhn', 'Regnbruser og hårtørrer'),
    ...basics,
  ],
  photos: [
    photo(
      'rubin-dining-kitchen',
      t(
        'Essplatz zwischen zwei Fenstern an der Küche',
        'Dining area between two windows by the kitchen',
        'Eethoek tussen twee ramen naast de keuken',
        'Spiseplads mellem to vinduer ved køkkenet',
      ),
    ),
    photo(
      'rubin-living',
      t(
        'Wohnzimmer mit Sofa und Sessel vor der Terrassentür',
        'Living room with sofa and armchair by the terrace doors',
        'Woonkamer met bank en fauteuil bij de terrasdeuren',
        'Stue med sofa og lænestol ved terrassedøren',
      ),
      1600,
      900,
    ),
    photo(
      'rubin-bedroom',
      t(
        'Schlafzimmer mit Doppelbett und großem Kleiderschrank',
        'Double bedroom with a large wardrobe',
        'Slaapkamer met tweepersoonsbed en grote kledingkast',
        'Soveværelse med dobbeltseng og stort klædeskab',
      ),
    ),
    photo(
      'rubin-bunk-room',
      t(
        'Etagenbett und Schrank im Kinderzimmer',
        'Bunk bed and wardrobe in the children’s room',
        'Stapelbed en kast in de kinderkamer',
        'Køjeseng og skab på børneværelset',
      ),
    ),
    photo(
      'rubin-bathroom',
      t(
        'Bad mit Dusche und weißem Waschtisch',
        'Shower room with white vanity unit',
        'Badkamer met douche en wit wastafelmeubel',
        'Badeværelse med bruser og hvidt vaskeskab',
      ),
    ),
    photo(
      'rubin-rain-shower',
      t(
        'Regendusche mit blauer Beleuchtung',
        'Rain shower with blue lighting',
        'Regendouche met blauwe verlichting',
        'Regnbruser med blåt lys',
      ),
    ),
  ],
}

const opal: Home = {
  slug: 'opal',
  ...units.opal,
  area: 55,
  bedrooms: 2,
  beds: familyBeds,
  floor: first,
  access: stairs,
  outdoor: t(
    'Zwei Balkone mit Deichblick',
    'Two balconies with dyke views',
    'Twee balkons met zicht op de dijk',
    'To altaner med udsigt til diget',
  ),
  headline: t(
    'Zwei Balkone für vier',
    'Two balconies for four',
    'Twee balkons voor vier',
    'To altaner til fire',
  ),
  description: t(
    'Auf welchem Balkon möchtest du frühstücken? In Opal hast du gleich zwei. Von einem schaust du über den Campingplatz zum Deich, vom anderen siehst du ihn seitlich. Abends ist auf dem Sofa und in den Sesseln Platz für euch vier.',
    'Which balcony will you choose for breakfast? Opal has two. One looks across the campsite towards the dyke, the other has a side view. In the evenings there’s room for four on the sofa and in the armchairs.',
    'Op welk balkon wil je ontbijten? Opal heeft er twee. Vanaf het ene kijk je over de camping naar de dijk, vanaf het andere zie je de dijk van opzij. ’s Avonds is er op de bank en in de fauteuils plek voor jullie vieren.',
    'Hvilken altan vil du spise morgenmad på? I Opal er der to. Fra den ene kan du se hen over campingpladsen til diget, fra den anden ser du diget fra siden. Om aftenen er der plads til alle fire i sofaen og lænestolene.',
  ),
  notes: [
    t(
      'Das Kinderzimmer hat ein Etagenbett. Für getrennte Einzelbetten auf einer Ebene schau dir auch Topas an.',
      'The children’s room has a bunk bed. If you prefer separate single beds at floor level, take a look at Topas.',
      'In de kinderkamer staat een stapelbed. Kijk ook eens bij Topas als je liever losse eenpersoonsbedden hebt.',
      'Der er køjeseng på børneværelset. Se også Topas, hvis du foretrækker separate enkeltsenge.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Kochfeld mit vier Zonen und Mini-Geschirrspüler',
      'Four-zone hob and compact dishwasher',
      'Kookplaat met vier zones en compacte vaatwasser',
      'Kogeplade med fire zoner og lille opvaskemaskine',
    ),
    double,
    smallBath,
    ...basics,
  ],
  photos: [
    photo(
      'opal-living',
      t(
        'Sofa und Sessel unter der Weltkarte',
        'Sofa and armchairs under a world map',
        'Bank en fauteuils onder de wereldkaart',
        'Sofa og lænestole under verdenskortet',
      ),
      1536,
      1024,
    ),
    photo(
      'opal-balcony-view',
      t(
        'Schmaler Balkon mit seitlichem Blick zum Deich',
        'Narrow balcony with a side view towards the dyke',
        'Smal balkon met zijdelings zicht op de dijk',
        'Smal altan med skråt kig mod diget',
      ),
      1024,
      1536,
    ),
    photo(
      'opal-dyke-view',
      t(
        'Vom Balkon über die Wohnwagen zum Deich',
        'View across the caravans towards the dyke',
        'Uitzicht over de caravans richting de dijk',
        'Udsigt over campingvognene mod diget',
      ),
    ),
    photo(
      'opal-2',
      t(
        'Offener Wohnbereich mit Esstisch und Küche',
        'Open living area with dining table and kitchen',
        'Open woonkamer met eettafel en keuken',
        'Åben stue med spisebord og køkken',
      ),
    ),
    photo(
      'opal-bedroom',
      t(
        'Schlafzimmer mit Doppelbett unter der Dachschräge',
        'Double bedroom with a sloping ceiling',
        'Slaapkamer met tweepersoonsbed onder het schuine dak',
        'Soveværelse med dobbeltseng under skråvæggen',
      ),
      1536,
      1024,
    ),
    photo(
      'opal-bedroom-wardrobe',
      t(
        'Kleiderschrank und Balkontür im Schlafzimmer',
        'Wardrobe and balcony door in the bedroom',
        'Kledingkast en balkondeur in de slaapkamer',
        'Klædeskab og altandør i soveværelset',
      ),
      1536,
      1024,
    ),
    photo(
      'opal-bunk-room',
      t(
        'Zweites Schlafzimmer mit Etagenbett',
        'Second bedroom with bunk bed',
        'Tweede slaapkamer met stapelbed',
        'Andet soveværelse med køjeseng',
      ),
      1536,
      1024,
    ),
  ],
}

const tuerkis: Home = {
  slug: 'tuerkis',
  ...units.tuerkis,
  area: 57,
  bedrooms: 2,
  beds: familyBeds,
  floor: first,
  access: stairs,
  outdoor: t(
    'Kleiner Balkon mit Deichblick',
    'Small balcony with a view of the dyke',
    'Klein balkon met uitzicht op de dijk',
    'Lille altan med udsigt til diget',
  ),
  headline: t(
    'Am Dachfenster frühstücken',
    'A seat by the window, a view of the dyke',
    'Een plek bij het raam en uitzicht op de dijk',
    'En plads ved vinduet og udsigt til diget',
  ),
  description: t(
    'Frische Brötchen auf den Tisch und den Himmel direkt darüber. In Türkis frühstückt ihr zu viert unterm Dachfenster neben der offenen Küche. Den Abwasch übernimmt die große Spülmaschine, während du auf dem kleinen Balkon zum Deich schaust.',
    'Put the rolls on the table and look up at the sky through the skylight. There’s room for four beside the open kitchen. Let the full-size dishwasher do the work while you enjoy the view towards the dyke from the small balcony.',
    'Verse broodjes op tafel en de lucht boven je. In Türkis ontbijt je met z’n vieren onder het dakraam naast de open keuken. Terwijl de grote vaatwasser zijn werk doet, kijk jij vanaf het kleine balkon naar de dijk.',
    'Friske rundstykker på bordet og himlen lige over jer. I Türkis er der plads til fire under tagvinduet ved det åbne køkken. Lad den store opvaskemaskine klare opvasken, mens du nyder udsigten til diget fra den lille altan.',
  ),
  notes: [
    t(
      'Das zweite Schlafzimmer ist klein und hat ein Etagenbett für zwei.',
      'The compact second bedroom has a bunk bed for two.',
      'In de kleine tweede slaapkamer staat een stapelbed voor twee.',
      'Det lille ekstra værelse har en køjeseng til to.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Induktionskochfeld mit vier Zonen und großer Geschirrspüler',
      'Four-zone induction hob and full-size dishwasher',
      'Inductiekookplaat met vier zones en grote vaatwasser',
      'Induktionskogeplade med fire zoner og stor opvaskemaskine',
    ),
    double,
    smallBath,
    ...basics,
  ],
  photos: [
    photo(
      'tuerkis-dining',
      t(
        'Weißer Esstisch für vier unter dem Dachfenster',
        'White table for four beneath a skylight',
        'Witte eettafel voor vier onder het dakraam',
        'Hvidt spisebord til fire under tagvinduet',
      ),
      1600,
      1055,
    ),
    photo(
      'tuerkis-kitchen',
      t(
        'Essplatz und offene Küche mit weißen Fronten',
        'Dining area and open kitchen with white cabinets',
        'Eethoek en open keuken met witte kastjes',
        'Spiseplads og åbent køkken med hvide skabe',
      ),
    ),
    photo(
      'tuerkis-living-kitchen',
      t(
        'Vom Wohnbereich in die Küche',
        'View from the living area into the kitchen',
        'Vanuit de woonkamer naar de keuken',
        'Fra stuen mod køkkenet',
      ),
      1600,
      2133,
    ),
    photo(
      'tuerkis-bedroom',
      t(
        'Doppelbett unter der Dachschräge',
        'Double bed under the sloping roof',
        'Tweepersoonsbed onder het schuine dak',
        'Dobbeltseng under skråvæggen',
      ),
    ),
    photo(
      'tuerkis-bunk-room',
      t(
        'Etagenbett am Fenster im kleinen Kinderzimmer',
        'Bunk bed by the window in the small children’s room',
        'Stapelbed bij het raam in de kleine kinderkamer',
        'Køjeseng ved vinduet i det lille børneværelse',
      ),
      1600,
      2133,
    ),
    photo(
      'tuerkis-living-tv',
      t(
        'Wohnbereich mit Fernseher und Balkontür',
        'Living area with TV and balcony door',
        'Woonkamer met tv en balkondeur',
        'Stue med tv og altandør',
      ),
      1600,
      2133,
    ),
  ],
}

const topas: Home = {
  slug: 'topas',
  ...units.topas,
  area: 76,
  bedrooms: 2,
  beds: t(
    'Doppelbett und drei Einzelbetten',
    'Double bed and three singles',
    'Tweepersoonsbed en drie eenpersoonsbedden',
    'Dobbeltseng og tre enkeltsenge',
  ),
  floor: t('2. Obergeschoss', 'Second floor', 'Tweede verdieping', '2. sal'),
  access: stairs,
  outdoor: t(
    'Kleiner Balkon mit Meerblick',
    'Small balcony with sea view',
    'Klein balkon met uitzicht op zee',
    'Lille altan med havudsigt',
  ),
  headline: t(
    'Unter dem Dach mit Blick aufs Meer',
    'Under the eaves with a sea view',
    'Onder het dak met uitzicht op zee',
    'Under taget med udsigt til havet',
  ),
  description: t(
    'Du möchtest von der Wohnung aus das Meer sehen? Vom kleinen Balkon im zweiten Stock blickst du über den Campingplatz und den Deich bis zur Nordsee. Im zweiten Schlafzimmer stehen drei Einzelbetten. So habt ihr zu fünft Platz.',
    'Would you like to see the sea from your apartment? The little second-floor balcony looks across the campsite and over the dyke to the North Sea. With three single beds in the second bedroom, there’s room for five of you.',
    'Wil je vanuit je appartement de zee zien? Vanaf het kleine balkon op de tweede verdieping kijk je over de camping en de dijk tot aan de Noordzee. In de tweede slaapkamer staan drie losse bedden. Zo is er plek voor vijf.',
    'Vil du gerne se havet fra din lejlighed? Fra den lille altan på anden sal kan du se hen over campingpladsen og diget til Vesterhavet. Med tre enkeltsenge i det andet soveværelse er der plads til fem.',
  ),
  notes: [
    t(
      'Die Wohnung liegt ganz oben. In den Schlafzimmern gibt es Dachschrägen.',
      'This is the top-floor apartment. The bedrooms have sloping ceilings.',
      'Dit appartement ligt op de bovenste verdieping. De slaapkamers hebben schuine wanden.',
      'Lejligheden ligger øverst i huset. Der er skråvægge i soveværelserne.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Kochfeld mit vier Zonen, Mini-Geschirrspüler und Mikrowelle mit Grill',
      'Four-zone hob, compact dishwasher and microwave with grill',
      'Kookplaat met vier zones, compacte vaatwasser en magnetron met grill',
      'Kogeplade med fire zoner, lille opvaskemaskine og mikroovn med grill',
    ),
    double,
    t(
      'Drei Einzelbetten mit je 90 cm Breite',
      'Three single beds, each 90 cm wide',
      'Drie eenpersoonsbedden van elk 90 cm breed',
      'Tre enkeltsenge på hver 90 cm i bredden',
    ),
    shower,
    ...basics,
  ],
  photos: [
    photo(
      'topas-living-view',
      t(
        'Zwei gestreifte Sofas vor der Balkontür',
        'Two striped sofas by the balcony doors',
        'Twee gestreepte banken bij de balkondeuren',
        'To stribede sofaer ved altandøren',
      ),
      1536,
      1024,
    ),
    photo(
      'topas-sea-view',
      t(
        'Blick über den Campingplatz zum Deich und zur Nordsee',
        'View across the campsite towards the dyke and the North Sea',
        'Uitzicht over de camping richting de dijk en de Noordzee',
        'Udsigt over campingpladsen mod diget og Nordsøen',
      ),
      1600,
      900,
    ),
    photo(
      'topas-dining-kids',
      t(
        'Essecke mit Blick ins zweite Schlafzimmer',
        'Dining nook looking into the second bedroom',
        'Eethoek met doorkijk naar de tweede slaapkamer',
        'Spisekrog med kig ind i det andet soveværelse',
      ),
      1600,
      900,
    ),
    photo(
      'topas-bedroom',
      t(
        'Doppelbett mit zwei Matratzen unter der Dachschräge',
        'Double bed with two mattresses under the sloping ceiling',
        'Tweepersoonsbed met twee matrassen onder het schuine dak',
        'Dobbeltseng med to madrasser under skråvæggen',
      ),
      1536,
      864,
    ),
    photo(
      'topas-kids-room',
      t(
        'Zwei der drei Einzelbetten im zweiten Schlafzimmer',
        'Two of the three single beds in the second bedroom',
        'Twee van de drie eenpersoonsbedden in de tweede slaapkamer',
        'To af de tre enkeltsenge i det andet soveværelse',
      ),
      1600,
      900,
    ),
    photo(
      'topas-kitchen',
      t(
        'Küchenzeile mit Mikrowelle, Spüle und Kaffeemaschine',
        'Kitchen with microwave, sink and coffee maker',
        'Keukenblok met magnetron, spoelbak en koffiezetapparaat',
        'Køkken med mikroovn, vask og kaffemaskine',
      ),
      1536,
      1024,
    ),
    photo(
      'topas-bathroom',
      t(
        'Badezimmer mit Waschbecken und Dachfenster',
        'Bathroom with washbasin and skylight',
        'Badkamer met wastafel en dakraam',
        'Badeværelse med håndvask og tagvindue',
      ),
      1600,
      900,
    ),
  ],
}

const bernstein: Home = {
  slug: 'bernstein',
  ...units.bernstein,
  area: 35,
  bedrooms: 1,
  beds: t('Doppelbett', 'Double bed', 'Tweepersoonsbed', 'Dobbeltseng'),
  floor: ground,
  access: t(
    'Eigener Eingang, eine Stufe',
    'Private entrance, one step',
    'Eigen ingang, één trede',
    'Egen indgang, ét trin',
  ),
  outdoor: terrace,
  headline: t(
    'Zu zweit mit eigener Haustür',
    'A place for two with its own front door',
    'Met z’n tweeën en een eigen voordeur',
    'Egen indgang og plads til to',
  ),
  description: t(
    'Eine Stufe am eigenen Eingang, dann seid ihr da. An der Terrassentür steht der Tisch für zwei. Und falls du abends noch ein Kapitel lesen möchtest, kann der andere im separaten Schlafzimmer schon schlafen.',
    'One step up at your own front door and you’re in. There’s a table for two by the terrace doors. If you feel like reading one more chapter, your partner can already be asleep in the separate bedroom.',
    'Eén trede bij jullie eigen voordeur en je bent binnen. Naast de terrasdeur staat een tafel voor twee. Wil je nog een hoofdstuk lezen? Dan kan de ander alvast gaan slapen in de aparte slaapkamer.',
    'Ét trin ved jeres egen indgang, så er I indenfor. Ved terrassedøren står et bord til to. Vil du læse et kapitel mere, kan den anden allerede gå til ro i det separate soveværelse.',
  ),
  notes: [
    t(
      'In der Küche gibt es weder Backofen noch Geschirrspüler.',
      'There is no oven or dishwasher in the kitchen.',
      'De keuken heeft geen oven of vaatwasser.',
      'Der er hverken ovn eller opvaskemaskine i køkkenet.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Offene Küche mit vier Kochzonen und Mikrowelle',
      'Open kitchen with a four-zone hob and microwave',
      'Open keuken met vier kookzones en magnetron',
      'Åbent køkken med fire kogezoner og mikroovn',
    ),
    double,
    shower,
    ...basics,
  ],
  photos: [
    photo(
      'bernstein-living-terrace',
      t(
        'Essplatz für zwei neben der Terrassentür',
        'Table for two by the terrace doors',
        'Tafel voor twee naast de terrasdeuren',
        'Spiseplads til to ved terrassedøren',
      ),
      1600,
      900,
    ),
    photo(
      'bernstein-entrance',
      t(
        'Eigener Eingang mit Blick in den Flur',
        'Private entrance looking down the hall',
        'Eigen ingang met zicht op de gang',
        'Egen indgang med kig ind i gangen',
      ),
    ),
    photo(
      'bernstein-sofa',
      t(
        'Sitzecke mit kariertem Sofa',
        'Seating area with a checked sofa',
        'Zithoek met geruite bank',
        'Siddekrog med ternet sofa',
      ),
    ),
    photo(
      'bernstein-bedroom',
      t(
        'Separates Schlafzimmer mit Doppelbett',
        'Separate bedroom with a double bed',
        'Aparte slaapkamer met tweepersoonsbed',
        'Separat soveværelse med dobbeltseng',
      ),
    ),
    photo(
      'bernstein-kitchen',
      t(
        'Weiße Küchenzeile mit Mikrowelle am Fenster',
        'White kitchenette with microwave by the window',
        'Wit keukenblok met magnetron bij het raam',
        'Hvidt tekøkken med mikroovn ved vinduet',
      ),
    ),
    photo(
      'bernstein-bathroom',
      t(
        'Helles Bad mit Fenster und Dusche',
        'Bright bathroom with window and shower',
        'Lichte badkamer met raam en douche',
        'Lyst badeværelse med vindue og bruser',
      ),
    ),
  ],
}

const smaragd: Home = {
  slug: 'smaragd',
  ...units.smaragd,
  area: 28,
  bedrooms: 0,
  beds: t('Zwei Einzelbetten', 'Two single beds', 'Twee eenpersoonsbedden', 'To enkeltsenge'),
  floor: first,
  access: t(
    'Offene Außentreppe aus Stahl',
    'Open steel staircase outside',
    'Open stalen buitentrap',
    'Åben udvendig ståltrappe',
  ),
  outdoor: t(
    'Balkon mit seitlichem Deichblick',
    'Balcony with a side view of the dyke',
    'Balkon met zijdelings zicht op de dijk',
    'Altan med skråt kig mod diget',
  ),
  headline: t(
    'Ein Studio mit eigenem Eingang',
    'A studio with its own entrance',
    'Een studio met eigen ingang',
    'Etværelseslejlighed med egen indgang',
  ),
  description: t(
    'Auf dem Balkon ist Platz für euch zwei und seitlich siehst du den Deich. Unter der Dachschräge teilen sich Sofa, Küchenzeile und zwei Einzelbetten einen Raum. Wenn du deinen Hund mitbringst, denk bitte an die offene Stahltreppe außen am Haus. Sie führt direkt zu deiner Tür.',
    'The balcony seats two with a side view of the dyke. The sofa, kitchenette and twin beds share one room under the sloping roof. If you’re bringing your dog, bear in mind that an open steel staircase outside leads up to your door.',
    'Op het balkon is plek voor twee en zie je de dijk van opzij. Onder het schuine dak staan bank, keukenblok en twee losse bedden in één ruimte. Reis je met je hond? Houd dan rekening met de open stalen buitentrap naar je voordeur.',
    'På altanen kan I sidde to og kigge skråt ud mod diget. Sofa, tekøkken og to enkeltsenge er samlet i ét rum under skråvæggene. Har du hund med, så husk, at der er en åben udvendig ståltrappe op til din dør.',
  ),
  notes: [
    t(
      'Wenn dein Hund keine offenen Treppen mag, schau dir auch Bernstein mit nur einer Stufe am Eingang an.',
      'If your dog dislikes open stairs, consider Bernstein. It has just one step at the entrance.',
      'Loopt je hond niet graag op een open trap? Kijk dan eens bij Bernstein, met maar één trede bij de ingang.',
      'Hvis din hund ikke bryder sig om åbne trapper, så se også Bernstein, hvor der kun er ét trin ved indgangen.',
    ),
    bedding,
  ],
  amenities: [
    t(
      'Cerankochfeld mit zwei Zonen und Mikrowelle',
      'Two-zone ceramic hob and microwave',
      'Keramische kookplaat met twee zones en magnetron',
      'Keramisk kogeplade med to zoner og mikroovn',
    ),
    t(
      'Zwei Einzelbetten, je 90 × 200 cm',
      'Two single beds, each 90 × 200 cm',
      'Twee eenpersoonsbedden van elk 90 × 200 cm',
      'To enkeltsenge på hver 90 × 200 cm',
    ),
    shower,
    ...basics,
  ],
  photos: [
    photo(
      'smaragd-living',
      t(
        'Sitzecke unter dem Dachfenster mit Zugang zum Balkon',
        'Seating area below the skylight by the balcony door',
        'Zithoek onder het dakraam bij de balkondeur',
        'Sofahjørne under tagvinduet ved altandøren',
      ),
    ),
    photo(
      'smaragd-balcony',
      t(
        'Balkon mit zwei Sesseln und kleinem Tisch',
        'Balcony with two chairs and a small table',
        'Balkon met twee stoelen en een tafeltje',
        'Altan med to stole og et lille bord',
      ),
    ),
    photo(
      'smaragd-open-studio',
      t(
        'Sofa und Küchenzeile im offenen Studio',
        'Sofa and kitchenette in the open studio',
        'Bank en keukenblok in de open studio',
        'Sofa og tekøkken i samme rum',
      ),
    ),
    photo(
      'smaragd-sleeping-area',
      t(
        'Eines der beiden Einzelbetten am Balkon',
        'One of the two single beds by the balcony',
        'Een van de twee eenpersoonsbedden bij het balkon',
        'En af de to enkeltsenge ved altanen',
      ),
    ),
    photo(
      'smaragd-kitchen',
      t(
        'Kleine Küchenzeile unter der Dachschräge',
        'Kitchenette under the sloping ceiling',
        'Keukenblok onder het schuine dak',
        'Tekøkken under skråvæggen',
      ),
      1600,
      2133,
    ),
    photo(
      'smaragd-bathroom',
      t(
        'Badezimmer mit blauer Beleuchtung',
        'Bathroom with blue lighting',
        'Badkamer met blauwe verlichting',
        'Badeværelse med blåt lys',
      ),
    ),
  ],
}

export const homes: Home[] = [saphir, rubin, opal, tuerkis, topas, bernstein, smaragd]
