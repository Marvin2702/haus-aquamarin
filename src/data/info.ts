import type { InfoPage, Local, Page, Slug } from '../lib/contract'
import { pages } from '../lib/routes'

const t = (de: string, en: string, nl: string, da: string): Local => ({ de, en, nl, da })

export const infoMeta: Record<InfoPage, { title: Local; description: Local }> = {
  guide: {
    title: t(
      'Büsum ab der Haustür',
      'Büsum on your doorstep',
      'Büsum vanaf je voordeur',
      'Büsum lige uden for døren',
    ),
    description: t(
      'Wo darf dein Hund ins Wasser? Was lohnt sich bei Regen? Sechs Tipps für Büsum, mit Wegen ab Haus Aquamarin und passenden Wohnungen.',
      'Where can your dog go for a swim? What if it rains? Six tips for exploring Büsum from Haus Aquamarin, with apartments to suit your plans.',
      'Waar mag je hond zwemmen? Wat kun je doen als het regent? Zes tips voor Büsum vanuit Haus Aquamarin, met een appartement dat bij je plannen past.',
      'Hvor må hunden bade? Hvad kan du lave i regnvejr? Seks tips til ture i Büsum fra Haus Aquamarin og forslag til en feriebolig, der passer til dig.',
    ),
  },
  arrival: {
    title: t(
      'Dein Weg zum Haus Aquamarin',
      'Getting to Haus Aquamarin',
      'Zo kom je bij Haus Aquamarin',
      'Sådan finder du Haus Aquamarin',
    ),
    description: t(
      'Große Tiefe 31, 25761 Büsum. So kommst du mit Auto oder Bahn zu uns und findest deinen Stellplatz am Haus.',
      'Große Tiefe 31, 25761 Büsum. Plan your journey by car or train and find out where to park when you arrive.',
      'Große Tiefe 31, 25761 Büsum. Plan je reis met de auto of de trein en lees waar je bij aankomst kunt parkeren.',
      'Große Tiefe 31, 25761 Büsum. Planlæg rejsen med bil eller tog, og se, hvor du kan parkere ved huset.',
    ),
  },
  longstay: {
    title: t(
      'Ein paar Wochen am Meer',
      'A few weeks by the sea',
      'Een paar weken aan zee',
      'Et par uger ved havet',
    ),
    description: t(
      'Du möchtest für mehrere Wochen oder Monate nach Büsum? Sag mir, wann und mit wem du kommst. Ich prüfe, welche Wohnung durchgehend frei ist.',
      'Thinking of spending a few weeks or months in Büsum? Tell me your dates and who’s coming. I’ll check which apartment is free for your whole stay.',
      'Een paar weken of maanden naar Büsum? Vertel me wanneer je komt en met wie. Dan kijk ik welk appartement de hele periode vrij is.',
      'Vil du til Büsum i flere uger eller måneder? Fortæl mig hvornår, og hvem du rejser med. Så ser jeg, hvilken bolig der er ledig under hele opholdet.',
    ),
  },
  faq: {
    title: t(
      'Häufige Fragen',
      'Frequently asked questions',
      'Veelgestelde vragen',
      'Ofte stillede spørgsmål',
    ),
    description: t(
      'Von der Buchung bis zur Abreise. Hier findest du Antworten zu Hunden, Kindern, Wäsche, Gästekarte, Ankunft und Zahlung im Haus Aquamarin.',
      'From booking to check-out, find answers about dogs, children, linen, guest cards, arrival times and payment at Haus Aquamarin.',
      'Van reserveren tot vertrek. Hier lees je alles over honden, kinderen, linnengoed, de gastenkaart, aankomst en betaling bij Haus Aquamarin.',
      'Fra booking til afrejse. Få svar om hunde, børn, sengetøj, gæstekort, ankomst og betaling i Haus Aquamarin.',
    ),
  },
  legal: {
    title: t('Impressum', 'Legal notice', 'Colofon', 'Virksomhedsoplysninger'),
    description: t(
      'Anbieterin, Kontakt und Bildnachweise für Haus Aquamarin in Büsum.',
      'Operator, contact details and photo credits for Haus Aquamarin in Büsum.',
      'Gegevens van de verhuurder, contact en fotoverantwoording voor Haus Aquamarin in Büsum.',
      'Udlejer, kontaktoplysninger og fotokreditering for Haus Aquamarin i Büsum.',
    ),
  },
  privacy: {
    title: t('Datenschutz', 'Privacy notice', 'Privacyverklaring', 'Privatlivspolitik'),
    description: t(
      'Wie Haus Aquamarin deine Daten bei der Suche und bei Anfragen verwendet und welche Rechte du hast.',
      'How Haus Aquamarin uses your data when you search or make an enquiry, and what rights you have.',
      'Hoe Haus Aquamarin je gegevens gebruikt bij het zoeken en bij aanvragen, en welke rechten je hebt.',
      'Sådan bruger Haus Aquamarin dine oplysninger ved søgninger og forespørgsler. Læs om dine rettigheder.',
    ),
  },
  terms: {
    title: t('Buchungsbedingungen', 'Booking terms', 'Boekingsvoorwaarden', 'Bookingbetingelser'),
    description: t(
      'So planst du deine Direktbuchung. Hier findest du die Regeln zu Belegung, Reisepreis, Zahlung, Storno und Aufenthalt im Haus Aquamarin.',
      'Plan a direct booking at Haus Aquamarin. Read about occupancy, prices, payment, cancellation and house rules.',
      'Rechtstreeks boeken bij Haus Aquamarin. Lees hier de afspraken over bezetting, kosten, betaling, annulering en verblijf.',
      'Planlæg din direkte booking hos Haus Aquamarin. Læs om antal gæster, priser, betaling, afbestilling og husregler.',
    ),
  },
}

type Link = { label: Local; page: Page } | { label: Local; href: string }
export interface Section {
  title: Local
  paragraphs: Local[]
  id?: string
  short?: Local
  links?: Link[]
  home?: { slug: Slug; reason: Local }
  showContact?: boolean
}

export const infoLabels = {
  index: t('Themen im Reiseführer', 'In this guide', 'In deze gids', 'I denne guide'),
  guide: t('Reiseführer', 'Local guide', 'Reisgids', 'Rejseguide'),
  image: t(
    'Die Familienlagune Perlebucht zwischen Büsum und der Nordsee',
    'The Perlebucht lagoon between Büsum and the North Sea',
    'De lagune Perlebucht tussen Büsum en de Noordzee',
    'Lagunen Perlebucht mellem Büsum og Nordsøen',
  ),
  arrival: t(
    'Haus Aquamarin mit rotem Ziegeldach und Balkonen',
    'Haus Aquamarin with its red tiled roof and balconies',
    'Haus Aquamarin met rood pannendak en balkons',
    'Haus Aquamarin med rødt tegltag og altaner',
  ),
  homes: t(
    'Alle Wohnungen ansehen',
    'See all apartments',
    'Bekijk alle appartementen',
    'Se alle ferieboliger',
  ),
  contact: t('Iris kontaktieren', 'Contact Iris', 'Neem contact op met Iris', 'Kontakt Iris'),
  longstay: t(
    'Langzeitaufenthalt anfragen',
    'Enquire about a longer stay',
    'Informeer naar een langer verblijf',
    'Spørg om et længere ophold',
  ),
  map: t(
    'Route in Google Maps öffnen',
    'Get directions on Google Maps',
    'Open de route in Google Maps',
    'Åbn ruten i Google Maps',
  ),
  mobile: t('Mobil', 'Mobile', 'Mobiel', 'Mobil'),
  phone: t('Telefon', 'Phone', 'Telefoon', 'Telefon'),
  notice: t(
    'Hinweise zur Vorschau',
    'Preview information',
    'Informatie over de proefversie',
    'Om prøveversionen',
  ),
  version: t(
    'Stand 12. Dezember 2026',
    'As of 12 December 2026',
    'Bijgewerkt op 12 december 2026',
    'Opdateret 12. december 2026',
  ),
}

const termsLink: Link = { page: 'terms', label: infoMeta.terms.title }
const taxLink: Link = {
  href: 'https://www.buesum.de/urlaub-planen/buesumer-gaestekarte',
  label: t(
    'Gästekarte und Tarife in Büsum',
    'Büsum guest card and rates',
    'Gastenkaart en tarieven in Büsum',
    'Gæstekort og takster i Büsum',
  ),
}

const guide: Section[] = [
  {
    id: 'strand',
    short: t('Strand', 'Beach', 'Strand', 'Strand'),
    title: t(
      'Mit der Badetasche zur Perlebucht',
      'Pack your beach bag for Perlebucht',
      'Met je strandtas naar de Perlebucht',
      'Tag strandtasken med til Perlebucht',
    ),
    paragraphs: [
      t(
        'Bis zum Zugang zur Familienlagune sind es etwa 400 Meter, zu Fuß rund fünf Minuten. Pack deine Gästekarte ein. Damit ist der Eintritt frei.',
        'The entrance to the lagoon is about 400 metres away, a five-minute walk. Bring your guest card for free entry.',
        'De ingang van de lagune ligt op ongeveer 400 meter, zo’n vijf minuten lopen. Met je gastenkaart heb je gratis toegang.',
        'Der er cirka 400 meter til indgangen til lagunen. Det tager omkring fem minutter til fods. Husk gæstekortet, så kommer du gratis ind.',
      ),
      t(
        'Im Sommer kannst du im Badebecken schwimmen, auch wenn draußen Ebbe ist. Für Wassersport gibt es einen eigenen Bereich. Wer den Sand lieber trocken mag, findet auf der Insel einen Kletterspielplatz.',
        'In summer you can swim in the lagoon even at low tide. Water sports have a separate area, and there’s a climbing playground on the island if you’d rather stay dry.',
        'In de zomer kun je ook bij eb in het zwembekken zwemmen. Watersporters hebben een eigen gedeelte. Liever droog blijven? Op het eiland is een klimspeeltuin.',
        'Om sommeren kan du svømme i badebassinet, også ved lavvande. Vandsport har sit eget område. Vil børnene hellere blive på land, er der en klatrelegeplads på øen.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/buesum-erleben/poi/familienlagune-perlebucht',
        label: t(
          'Zur Familienlagune Perlebucht',
          'Explore the Perlebucht lagoon',
          'Ontdek de Familienlagune Perlebucht',
          'Læs om Familienlagune Perlebucht',
        ),
      },
    ],
    home: {
      slug: 'opal',
      reason: t(
        'Vom Balkon in Opal siehst du den Deich.',
        'See the dyke from the balcony at Opal.',
        'Vanaf het balkon van Opal kijk je uit op de dijk.',
        'Fra altanen i Opal kan du se diget.',
      ),
    },
  },
  {
    id: 'familie',
    short: t('Mit Kindern', 'With children', 'Met kinderen', 'Med børn'),
    title: t(
      'Ein Strandvormittag mit Kindern',
      'A morning at the beach with children',
      'Een ochtend aan zee met kinderen',
      'En formiddag på stranden med børn',
    ),
    paragraphs: [
      t(
        'Starte mit dem Spielplatz auf der Watt’n Insel. Den Kinderwagen kannst du mitnehmen, einen Wickelraum gibt es vor Ort. Für die Mittagspause seid ihr schnell wieder in der Wohnung.',
        'Start at the playground on Watt’n Insel. The island is pushchair-friendly and has baby changing facilities. It’s a short walk home for lunch or a nap.',
        'Begin bij de speeltuin op het eiland Watt’n Insel. Je kunt de kinderwagen meenemen en er is een verschoonruimte. Voor de lunch of een dutje ben je zo weer thuis.',
        'Begynd på legepladsen på Watt’n Insel. Du kan tage barnevognen med, og der er puslerum på øen. Til frokost eller middagslur er I hurtigt hjemme igen.',
      ),
      t(
        'Braucht ihr drei einzelne Betten für die Kinder? In Topas stehen sie zusammen in einem Zimmer. Die Wohnung liegt im zweiten Stock. Wenn du mit Kinderwagen lieber im Erdgeschoss bleibst, schau dir Saphir mit Etagenbett an.',
        'Need three single beds for the children? Topas has them in one room, two floors up. If you have a pushchair and prefer the ground floor, Saphir has bunk beds.',
        'Drie losse bedden nodig voor de kinderen? In Topas staan ze op één kamer op de tweede verdieping. Blijf je met een kinderwagen liever op de begane grond, kijk dan eens naar Saphir met een stapelbed.',
        'Skal børnene have tre enkeltsenge? I Topas står de i samme værelse på anden sal. Vil du helst have barnevognen i stueplan, så se på Saphir med køjeseng.',
      ),
    ],
    links: [
      {
        page: 'topas',
        label: t(
          'Topas für fünf ansehen',
          'See Topas for five',
          'Bekijk Topas voor vijf personen',
          'Se Topas til fem personer',
        ),
      },
    ],
    home: {
      slug: 'saphir',
      reason: t(
        'Saphir hat zwei Schlafzimmer und eine eigene Terrasse.',
        'Saphir has two bedrooms and a private terrace.',
        'Saphir heeft twee slaapkamers en een eigen terras.',
        'Saphir har to soveværelser og egen terrasse.',
      ),
    },
  },
  {
    id: 'hund',
    short: t('Mit Hund', 'With a dog', 'Met de hond', 'Med hund'),
    title: t(
      'Zum Hundestrand am Aufgang 14',
      'The dog beach at access point 14',
      'Naar het hondenstrand bij opgang 14',
      'Hundestranden ved opgang 14',
    ),
    paragraphs: [
      t(
        'Zum Hundestrand Nord läufst du vom Haus etwa 900 Meter, rund zwölf Minuten. Hinter der Buhne führt eine Treppe ins Wasser. Dort darf dein Hund angeleint mit hinein.',
        'The northern dog beach is about 900 metres from the house, a twelve-minute walk. Steps behind the stone breakwater lead down to the sea. Your dog can go in here on a lead.',
        'Het noordelijke hondenstrand ligt op ongeveer 900 meter, twaalf minuten lopen. Achter de stenen golfbreker gaat een trap naar zee. Daar mag je hond aangelijnd het water in.',
        'Der er cirka 900 meter til den nordlige hundestrand, omkring tolv minutter til fods. Bag stenhøfden fører en trappe ned til havet. Her må hunden komme med i vandet i snor.',
      ),
      t(
        'Auch am Hundestrand gilt Leinenpflicht. Für die Gassirunde kannst du das ganze Jahr oben auf dem Deich gehen. Auf die Watt’n Insel dürfen Hunde grundsätzlich nicht mit. Für Assistenzhunde gelten Ausnahmen.',
        'Keep your dog on a lead, even on the dog beach. You can walk along the top of the dyke all year. Dogs aren’t allowed on Watt’n Insel, with exceptions for assistance dogs.',
        'Ook op het hondenstrand geldt een aanlijnplicht. Boven op de dijk kun je het hele jaar wandelen met je hond. Op Watt’n Insel zijn honden niet toegestaan, met uitzonderingen voor assistentiehonden.',
        'Hold hunden i snor, også på hundestranden. I kan gå tur på toppen af diget året rundt. Hunde må som udgangspunkt ikke komme med på Watt’n Insel. Der er undtagelser for assistancehunde.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/urlaub-planen/urlaub-mit-hund',
        label: t(
          'Büsums Regeln für Hunde',
          'Local rules for dogs',
          'Regels voor honden in Büsum',
          'Regler for hunde i Büsum',
        ),
      },
    ],
    home: {
      slug: 'bernstein',
      reason: t(
        'Zu zweit mit Hund? Bernstein liegt im Erdgeschoss und hat eine Terrasse. Am eigenen Eingang gibt es eine Stufe.',
        'Two of you and a dog? Bernstein has a ground-floor terrace and a private entrance with one step.',
        'Met z’n tweeën en de hond? Bernstein heeft een terras op de begane grond en een eigen ingang met één trede.',
        'To personer og en hund? Bernstein har terrasse i stueplan og ét trin ved sin private indgang.',
      ),
    },
  },
  {
    id: 'regen',
    short: t('Bei Regen', 'Rainy days', 'Bij regen', 'I regnvejr'),
    title: t(
      'Wenn es den ganzen Tag regnet',
      'When the rain sets in',
      'Als het de hele dag regent',
      'Når det regner hele dagen',
    ),
    paragraphs: [
      t(
        'Im Wellenbad Meerzeit am Südstrand 9 gibt es eine Rutsche und einen Spielkutter. Nimm die Gästekarte mit und schau vor dem Losgehen nach den Öffnungszeiten. An Feiertagen und während der Wartung können sie sich ändern.',
        'Meerzeit wave pool at Südstrand 9 has a water slide and a play boat. Take your guest card and check opening times before you go. Public holidays and maintenance can affect the schedule.',
        'Het golfslagbad Meerzeit aan Südstrand 9 heeft een glijbaan en een speelboot. Neem je gastenkaart mee en bekijk voor vertrek de openingstijden. Op feestdagen en tijdens onderhoud kunnen die anders zijn.',
        'I bølgebadet Meerzeit på Südstrand 9 finder du en vandrutsjebane og en legekutter. Husk gæstekortet, og tjek åbningstiderne hjemmefra. Der kan være ændringer på helligdage og under vedligeholdelse.',
      ),
      t(
        'Lieber im Trockenen bleiben? Im museum am meer am Fischereihafen dreht sich vieles um die Büsumer Krabbenfischerei. Für den Rückweg lohnt ein Blick auf die Kutter im Hafen.',
        'Prefer to stay dry? The museum am meer at the fishing harbour tells the story of Büsum’s shrimp fishing trade. Look out for the cutters in the harbour on your way back.',
        'Blijf je liever droog? In het museum am meer aan de vissershaven ontdek je hoe de garnalenvisserij in Büsum werkt. Kijk op de terugweg even naar de kotters in de haven.',
        'Vil du hellere være på land? På museum am meer ved fiskerihavnen kan du lære om rejefiskeriet i Büsum. Kig efter kutterne i havnen på vejen hjem.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/meerzeit/wellenbad',
        label: t(
          'Öffnungszeiten im Wellenbad',
          'Wave pool opening times',
          'Openingstijden van het golfslagbad',
          'Bølgebadets åbningstider',
        ),
      },
    ],
    home: {
      slug: 'rubin',
      reason: t(
        'Im Essbereich von Rubin ist Platz für einen Spielenachmittag.',
        'Gather round the table in Rubin for an afternoon of board games.',
        'Schuif in Rubin aan de eettafel voor een middag spelletjes.',
        'Sæt jer ved spisebordet i Rubin til en eftermiddag med brætspil.',
      ),
    },
  },
  {
    id: 'watt',
    short: t('Ins Watt', 'Mudflats', 'Het wad op', 'På vaden'),
    title: t(
      'Mit einer Führung ins Watt',
      'Explore the mudflats with a guide',
      'Met een gids het wad op',
      'Med en guide ud på vaden',
    ),
    paragraphs: [
      t(
        'Was steckt in den kleinen Sandhäufchen? Eine Familienführung mit einem Nationalparkguide gibt dir Zeit, genauer hinzusehen. Wähle eine Tour passend zum Alter der Kinder. Treffpunkt und Startzeit richten sich nach der Tour und den Gezeiten. Frag vorab nach dem richtigen Schuhwerk.',
        'What’s hiding under those tiny piles of sand? A family walk with a national park guide gives you time to take a closer look. Pick a walk that suits the children’s ages. Check the meeting point and tide-dependent start time, and ask what shoes to wear.',
        'Wat zit er onder die kleine hoopjes zand? Tijdens een gezinstocht met een gids van het nationale park kun je rustig kijken. Kies een tocht die bij de leeftijd van je kinderen past. Check het verzamelpunt en de vertrektijd, die afhangt van het getij. Vraag ook welke schoenen je nodig hebt.',
        'Hvad gemmer der sig under de små sandbunker? På en familietur med en nationalparkguide er der tid til at kigge efter. Vælg en tur, der passer til børnenes alder. Tjek mødested og starttid, som afhænger af tidevandet, og spørg, hvilket fodtøj du skal have med.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/buesum-erleben/wattenmeer/wattfuehrungen',
        label: t(
          'Wattführungen und Termine',
          'Guided walks and dates',
          'Wadexcursies en data',
          'Guidede ture og datoer',
        ),
      },
    ],
  },
  {
    id: 'rad',
    short: t('Mit dem Rad', 'Cycling', 'Fietsen', 'På cykel'),
    title: t(
      'Wind im Rücken auf dem Heimweg',
      'Save the tailwind for the ride home',
      'Met de wind mee naar huis',
      'Medvind på hjemturen',
    ),
    paragraphs: [
      t(
        'Schau vor der Radtour auf die Windrichtung. Starte möglichst gegen den Wind, damit der Rückweg leichter fällt. Halte dich an die ausgeschilderten Radwege. Vor den Deichaufgängen kannst du dein Rad abstellen, im Haus Aquamarin gibt es eine abschließbare Fahrradgarage.',
        'Check the wind direction before setting out. Ride into the wind first for an easier return. Follow the signed cycle routes and leave your bike at the racks by the dyke entrances. Back at Haus Aquamarin you can keep it in the lockable bike garage.',
        'Kijk eerst waar de wind vandaan komt. Begin als het kan met tegenwind, dan fiets je makkelijker terug. Volg de aangegeven fietsroutes. Je kunt je fiets bij de dijkopgangen stallen. Bij Haus Aquamarin is een afsluitbare fietsenstalling.',
        'Tjek vindretningen, inden du cykler af sted. Begynd gerne i modvind, så hjemturen bliver lettere. Følg de afmærkede cykelruter. Du kan stille cyklen ved opgangene til diget. Hos Haus Aquamarin er der en aflåselig cykelgarage.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/buesum-erleben/fuehrungen',
        label: t(
          'Geführte Touren in Büsum',
          'Guided tours in Büsum',
          'Rondleidingen in Büsum',
          'Guidede ture i Büsum',
        ),
      },
    ],
  },
]

const arrival: Section[] = [
  {
    title: t('Mit dem Auto', 'By car', 'Met de auto', 'I bil'),
    paragraphs: [
      t(
        'Aus Hamburg fährst du auf der A23 bis Heide-West, dann auf der B203 Richtung Büsum. Gib „Große Tiefe 31, 25761 Büsum“ ins Navi ein. Zu jeder Wohnung gehört ein kostenloser Stellplatz direkt am Haus.',
        'From Hamburg, take the A23 to Heide-West, then the B203 towards Büsum. Enter “Große Tiefe 31, 25761 Büsum” in your satnav. Each apartment has one free parking space at the house.',
        'Rijd vanuit Hamburg over de A23 tot Heide-West en neem de B203 richting Büsum. Voer “Große Tiefe 31, 25761 Büsum” in op je navigatie. Elk appartement heeft één gratis parkeerplaats bij het huis.',
        'Fra Hamburg tager du A23 til Heide-West og derefter B203 mod Büsum. Skriv “Große Tiefe 31, 25761 Büsum” i din GPS. Der er én gratis parkeringsplads ved huset til hver feriebolig.',
      ),
    ],
    links: [
      {
        href: 'https://www.google.com/maps/dir/?api=1&destination=54.1376163%2C8.8448759',
        label: infoLabels.map,
      },
    ],
  },
  {
    title: t('Mit der Bahn', 'By train', 'Met de trein', 'Med tog'),
    paragraphs: [
      t(
        'In Heide (Holst) steigst du in die Regionalbahn nach Büsum um. Vom Bahnhof Büsum bis zum Haus sind es etwa 1,9 Kilometer oder 26 Minuten zu Fuß. Mit schweren Koffern würde ich für das letzte Stück ein Taxi einplanen.',
        'At Heide (Holst), change to the regional train to Büsum. The house is about 1.9 km from Büsum station, a 26-minute walk. With heavy bags, I’d plan on a taxi for the last stretch.',
        'Stap in Heide (Holst) over op de regionale trein naar Büsum. Vanaf station Büsum is het ongeveer 1,9 kilometer, zo’n 26 minuten lopen. Met zware koffers zou ik voor het laatste stuk een taxi nemen.',
        'Skift i Heide (Holst) til regionaltoget mod Büsum. Fra stationen i Büsum er der cirka 1,9 km til huset. Det tager omkring 26 minutter til fods. Med tunge kufferter ville jeg tage en taxa det sidste stykke.',
      ),
    ],
    links: [
      {
        href: 'https://www.buesum.de/urlaub-planen/anreise-und-mobilitaet',
        label: t(
          'Aktuelle Anreisehinweise für Büsum',
          'Latest travel information for Büsum',
          'Actuele reisinformatie voor Büsum',
          'Aktuel rejseinformation for Büsum',
        ),
      },
    ],
  },
  {
    title: t('Ankommen und auspacken', 'Getting settled', 'Aankomen en uitpakken', 'Når du kommer frem'),
    paragraphs: [
      t(
        'Deine Wohnung ist ab 15 Uhr für dich da. Kommst du spät, klär die Schlüsselübergabe vorher mit mir. Am Abreisetag gibst du die Wohnung bis 10 Uhr zurück. Für andere Zeiten frag mich bitte vorab.',
        'Your apartment is ready from 3 pm. If you’re arriving late, arrange key collection with me in advance. Check-out is by 10 am. Please ask ahead if you need different times.',
        'Vanaf 15.00 uur kun je in je appartement. Kom je laat aan? Spreek dan vooraf met me af hoe je de sleutel krijgt. Op de dag van vertrek lever je het appartement uiterlijk om 10.00 uur op. Vraag me vooraf naar andere tijden.',
        'Du kan flytte ind fra kl. 15. Kommer du sent, så aftal på forhånd med mig, hvordan du får nøglen. På afrejsedagen skal du være ude senest kl. 10. Kontakt mig gerne i forvejen, hvis du ønsker andre tider.',
      ),
    ],
    links: [{ page: 'contact', label: infoLabels.contact }],
  },
]

export const walks: [Local, string, number][] = [
  [t('Deich', 'Dyke', 'Dijk', 'Dige'), '350 m', 5],
  [
    t('Zugang zur Familienlagune', 'Lagoon entrance', 'Ingang van de lagune', 'Indgang til lagunen'),
    '400 m',
    5,
  ],
  [t('Hundestrand Nord', 'North dog beach', 'Hondenstrand Noord', 'Nordlig hundestrand'), '900 m', 12],
  [
    t(
      'EDEKA Nordseestraße',
      'EDEKA on Nordseestraße',
      'EDEKA aan de Nordseestraße',
      'EDEKA på Nordseestraße',
    ),
    '950 m',
    13,
  ],
  [
    t('Zentrum, Alleestraße', 'Town centre, Alleestraße', 'Centrum, Alleestraße', 'Centrum, Alleestraße'),
    '1 700 m',
    23,
  ],
  [t('Bahnhof Büsum', 'Büsum station', 'Station Büsum', 'Büsum station'), '1 900 m', 26],
]

const longstay: Section[] = [
  {
    title: t(
      'Eine Wohnung für den ganzen Aufenthalt',
      'One apartment for the entire stay',
      'Eén appartement voor je hele verblijf',
      'Én bolig under hele opholdet',
    ),
    paragraphs: [
      t(
        'Wenn du beim Anreisetag flexibel bist, nenne mir gern zwei oder drei mögliche Termine. So kann ich nach einer Wohnung suchen, in der du zwischendurch nicht umziehen musst. Den Preis für die gesamte Zeit frage bitte direkt bei mir an.',
        'If you can be flexible, send me two or three possible arrival dates. That makes it easier to find an apartment where you won’t have to move halfway through. Ask me directly for a price for the full stay.',
        'Kun je schuiven met je aankomstdag? Stuur me dan twee of drie mogelijke data. Zo kan ik een appartement zoeken waar je de hele tijd kunt blijven. Vraag me rechtstreeks naar de prijs voor de hele periode.',
        'Er du fleksibel med ankomstdagen, så send gerne to eller tre mulige datoer. Så kan jeg lede efter en bolig, hvor du slipper for at flytte undervejs. Spørg mig direkte om en samlet pris for opholdet.',
      ),
      t(
        'Sag mir auch, ob du Hunde mitbringst, welche Betten du brauchst und ob Treppen für dich infrage kommen. Falls du Bettwäsche oder Handtücher dazubuchst, frag mich bitte auch nach den Kosten und Terminen für einen Wäschewechsel.',
        'Tell me if you’re bringing dogs, which beds you need and whether stairs work for you. If you add bed linen or towels, ask me about the cost and timing of any changes.',
        'Vertel ook of je honden meeneemt, welke bedden je nodig hebt en of trappen voor jou een probleem zijn. Huur je beddengoed of handdoeken, vraag me dan ook wanneer je schone sets kunt krijgen en wat die kosten.',
        'Fortæl også, om du har hund med, hvilke senge du har brug for, og om trapper er et problem. Hvis du vil leje sengetøj eller håndklæder, så spørg mig om priser og muligheder for at få rene sæt undervejs.',
      ),
    ],
  },
  {
    title: t(
      'Einkaufen und selbst kochen',
      'Shopping and cooking',
      'Boodschappen doen en koken',
      'Indkøb og madlavning',
    ),
    paragraphs: [
      t(
        'Alle Wohnungen haben eine eigene Küche und kostenloses WLAN. Zum Supermarkt in der Nordseestraße läufst du etwa 13 Minuten. Dein Fahrrad kannst du in der abschließbaren Garage unterstellen.',
        'Every apartment has its own kitchen and free Wi-Fi. The supermarket on Nordseestraße is about a 13-minute walk away. There is a lockable garage for your bike.',
        'Alle appartementen hebben een eigen keuken en gratis wifi. Naar de supermarkt aan de Nordseestraße loop je in ongeveer 13 minuten. Je fiets kan in de afsluitbare stalling.',
        'Alle boliger har eget køkken og gratis wi-fi. Der er cirka 13 minutters gang til supermarkedet på Nordseestraße. Du kan stille cyklen i den aflåselige garage.',
      ),
    ],
    links: [{ page: 'apartments', label: infoLabels.homes }],
  },
]

const faq: Section[] = [
  {
    title: t(
      'Wie finde ich die richtige Wohnung für meine Familie?',
      'Which apartment will suit my family?',
      'Welk appartement past bij mijn gezin?',
      'Hvilken bolig passer til min familie?',
    ),
    paragraphs: [
      t(
        'Gib alle Mitreisenden mit ihrem Alter bei Anreise an. Kinder ab drei Jahren brauchen einen regulären Schlafplatz. Kinder unter drei Jahren erfasst du separat. Klär mit mir vor der Buchung, wie viel Platz für ein Babybett bleibt. Besonders praktisch sind die getrennten Schlafzimmer in Saphir und die drei Einzelbetten in Topas.',
        'Include everyone travelling, using their age at check-in. Children aged three and over need a regular bed. Enter under-threes separately and ask me about space for a cot before you book. Saphir has separate bedrooms, and Topas has three single beds in one room.',
        'Geef alle reizigers op met hun leeftijd bij aankomst. Vanaf drie jaar hebben kinderen een gewone slaapplaats nodig. Kinderen onder de drie vul je apart in. Vraag me voor het boeken hoeveel ruimte er voor een kinderbedje is. Saphir heeft aparte slaapkamers en Topas heeft drie losse bedden in één kamer.',
        'Oplys alle gæster og deres alder ved ankomst. Børn fra tre år skal have en almindelig soveplads. Angiv børn under tre år særskilt. Spørg mig om plads til en barneseng, inden du booker. Saphir har separate soveværelser, og Topas har tre enkeltsenge i ét værelse.',
      ),
    ],
    links: [
      { page: 'saphir', label: t('Saphir ansehen', 'See Saphir', 'Bekijk Saphir', 'Se Saphir') },
      { page: 'topas', label: t('Topas ansehen', 'See Topas', 'Bekijk Topas', 'Se Topas') },
    ],
  },
  {
    title: t(
      'Was kostet es, den Hund mitzubringen?',
      'How much does it cost to bring a dog?',
      'Wat kost het om de hond mee te nemen?',
      'Hvad koster det at tage hunden med?',
    ),
    paragraphs: [
      t(
        'Der erste Hund kostet 46 € pro Aufenthalt, ein zweiter zusätzlich 23 €. Gib beide bei der Suche an. Bernstein und Saphir liegen im Erdgeschoss. Am Eingang von Bernstein gibt es eine Stufe.',
        'The first dog costs €46 per stay. A second dog costs an extra €23. Include both in your search. Bernstein and Saphir are on the ground floor. There’s one step at the entrance to Bernstein.',
        'De eerste hond kost € 46 per verblijf en een tweede hond € 23 extra. Geef ze allebei op bij het zoeken. Bernstein en Saphir liggen op de begane grond. Bij de ingang van Bernstein is één trede.',
        'Den første hund koster 46 € pr. ophold og den næste yderligere 23 €. Tag begge med i søgningen. Bernstein og Saphir ligger i stueplan. Der er ét trin ved indgangen til Bernstein.',
      ),
    ],
    links: [{ page: 'guide', label: infoMeta.guide.title }],
  },
  {
    title: t(
      'Kann ich eigene Wäsche mitbringen?',
      'Can I bring my own bed linen and towels?',
      'Mag ik eigen beddengoed en handdoeken meenemen?',
      'Må jeg selv tage sengetøj og håndklæder med?',
    ),
    paragraphs: [
      t(
        'Ja. Bringst du alles selbst mit, zahlst du dafür nichts extra. Alternativ kannst du Bettwäsche für 12 € pro Person und Handtücher für 9 € pro Satz auswählen. Für die Kleinsten kannst du ein Babybett und einen Hochstuhl für je 5 € pro Aufenthalt anfragen.',
        'Yes, at no extra charge. You can also add bed linen at €12 per person and towels at €9 per set. A cot and a high chair are available on request at €5 each per stay.',
        'Ja, dat kan zonder extra kosten. Je kunt ook beddengoed voor € 12 per persoon en handdoeken voor € 9 per set bijboeken. Een kinderbedje en een kinderstoel kun je aanvragen voor € 5 per stuk per verblijf.',
        'Ja, uden ekstra betaling. Du kan også vælge sengetøj til 12 € pr. person og håndklæder til 9 € pr. sæt. Du kan spørge om en barneseng og en høj stol til 5 € pr. stk. pr. ophold.',
      ),
    ],
  },
  {
    title: t(
      'Warum kann die fünfte Nacht günstiger sein?',
      'Why can five nights cost less than four?',
      'Waarom kunnen vijf nachten goedkoper zijn dan vier?',
      'Hvorfor kan fem nætter være billigere end fire?',
    ),
    paragraphs: [
      t(
        'Bei einer bis vier Nächten kommen einmalig 85 € dazu. Ab der fünften Nacht entfällt der Zuschlag. Vergleiche bei vier Nächten beide Gesamtpreise. Der Preis für die zusätzliche Nacht und die Kurabgabe für einen weiteren Tag zählen mit.',
        'Stays of one to four nights carry a one-off €85 supplement. It disappears at five nights. Compare both totals, allowing for the extra night and another day of visitor tax.',
        'Voor één tot vier nachten geldt een eenmalige toeslag van € 85. Vanaf vijf nachten vervalt die. Vergelijk beide totaalprijzen en houd rekening met de prijs van de extra nacht en een dag extra toeristenbelasting.',
        'Ved én til fire nætter betaler du et tillæg på 85 € én gang. Fra fem nætter bortfalder tillægget. Sammenlign de to priser inklusive den ekstra nat og turistafgift for en ekstra dag.',
      ),
    ],
  },
  {
    title: t(
      'Kann ich heute noch anreisen?',
      'Can I arrive today?',
      'Kan ik vandaag nog aankomen?',
      'Kan jeg ankomme i dag?',
    ),
    paragraphs: [
      t(
        'Ruf mich bitte an, wenn du noch heute kommen möchtest. Für morgen klären wir die Anfrage nach 16 Uhr Ortszeit ebenfalls persönlich. So kann ich prüfen, ob die Wohnung rechtzeitig für dich bereit ist.',
        'Please call me if you want to arrive today or if it’s past 4 pm local time and you’d like to arrive tomorrow. I’ll check whether I can have the apartment ready in time.',
        'Bel me even als je vandaag nog wilt komen. Wil je morgen aankomen en is het al na 16.00 uur lokale tijd? Bel me dan ook. Dan ga ik na of het appartement op tijd klaar is.',
        'Ring til mig, hvis du vil komme i dag. Det gælder også efter kl. 16 lokal tid, hvis du vil ankomme i morgen. Så kan jeg se, om boligen kan være klar til dig i tide.',
      ),
    ],
    links: [
      { href: 'tel:+491727952082', label: t('Iris anrufen', 'Call Iris', 'Bel Iris', 'Ring til Iris') },
    ],
  },
  {
    title: t(
      'Wann kann ich einziehen und wo parke ich?',
      'When can I check in and where do I park?',
      'Wanneer kan ik inchecken en waar parkeer ik?',
      'Hvornår kan jeg tjekke ind, og hvor parkerer jeg?',
    ),
    paragraphs: [
      t(
        'Anreise ab 15 Uhr, Abreise bis 10 Uhr. Bei später Ankunft sprich die Schlüsselübergabe kurz mit mir ab. Pro Wohnung ist ein Stellplatz am Haus kostenlos.',
        'Check in from 3 pm and check out by 10 am. If you’ll arrive late, arrange key collection with me first. Each apartment includes one free parking space at the house.',
        'Inchecken kan vanaf 15.00 uur, uitchecken tot 10.00 uur. Kom je laat aan, spreek dan vooraf af hoe je de sleutel krijgt. Elk appartement heeft één gratis parkeerplaats bij het huis.',
        'Indtjekning fra kl. 15, udtjekning senest kl. 10. Ved sen ankomst aftaler vi nøgleudlevering på forhånd. Der er én gratis parkeringsplads ved huset pr. bolig.',
      ),
    ],
    links: [{ page: 'arrival', label: infoMeta.arrival.title }],
  },
  {
    title: t(
      'Wie funktioniert die Gästekarte?',
      'How does the guest card work?',
      'Hoe werkt de gastenkaart?',
      'Hvordan fungerer gæstekortet?',
    ),
    paragraphs: [
      t(
        'Haus Aquamarin stellt die Gästekarte aus. Für die Kurabgabe in Büsum zählen auch An- und Abreisetag. Kinder unter 16 Jahren sind befreit. Bei einer Ermäßigung kläre die Nachweise bitte direkt mit mir, ohne sensible Unterlagen ins Kontaktformular zu kopieren.',
        'Haus Aquamarin issues your guest card. Büsum charges visitor tax for both arrival and departure days. Under-16s are exempt. Discuss proof of any discount with me directly. Please keep sensitive information out of the contact form.',
        'Haus Aquamarin verstrekt de gastenkaart. Voor de toeristenbelasting in Büsum tellen de aankomst- en vertrekdag allebei mee. Kinderen onder de 16 zijn vrijgesteld. Overleg rechtstreeks met mij over bewijs voor korting. Deel geen gevoelige informatie via het contactformulier.',
        'Haus Aquamarin udsteder gæstekortet. I Büsum tæller både ankomst- og afrejsedagen med i turistafgiften. Børn under 16 år er fritaget. Tal med mig direkte om dokumentation for rabat. Undlad at sende følsomme oplysninger via kontaktformularen.',
      ),
    ],
    links: [taxLink],
  },
  {
    title: t(
      'Wann zahle ich und was passiert bei einer Stornierung?',
      'When do I pay, and what if I cancel?',
      'Wanneer betaal ik en wat als ik annuleer?',
      'Hvornår skal jeg betale, og hvad hvis jeg afbestiller?',
    ),
    paragraphs: [
      t(
        'Üblicherweise zahlst du 50 € an. Der Rest ist 30 Tage vor der Anreise fällig. Bis einschließlich dieses Tages ist eine Stornierung nach den veröffentlichten Bedingungen kostenlos. Die genauen Fristen und Beträge für deine Reise siehst du vor dem Abschluss.',
        'The usual deposit is €50 and the balance is due 30 days before arrival. Under the published terms you can cancel free of charge up to and including that day. Review the dates and amounts for your stay before you proceed.',
        'Normaal betaal je € 50 aan. De rest betaal je 30 dagen voor aankomst. Volgens de gepubliceerde voorwaarden kun je tot en met die dag gratis annuleren. Controleer de precieze data en bedragen voor je verblijf in het overzicht.',
        'Normalt betaler du 50 € i forskud. Resten forfalder 30 dage før ankomst. Efter de offentliggjorte betingelser kan du afbestille gratis til og med den dag. De præcise frister og beløb for dit ophold kan du se i oversigten.',
      ),
    ],
    links: [termsLink],
  },
]

const terms: Section[] = [
  {
    title: t(
      'Anfrage und Bestätigung',
      'Enquiry and confirmation',
      'Aanvraag en bevestiging',
      'Forespørgsel og bekræftelse',
    ),
    paragraphs: [
      t(
        'Eine Suche oder Anfrage reserviert keine Wohnung. Eine Simulation löst weder Buchung noch Zahlung aus. Bei einer Direktbuchung kommt der Vertrag mit der Bestätigung durch Iris Borck-Martin zustande. Maßgeblich sind deine Bestätigung und die vereinbarten Bedingungen. Bei Buchungen über Portale beachte die dort vereinbarten Regeln.',
        'A search or enquiry does not reserve an apartment. A simulation creates no booking or payment. A direct booking takes effect when Iris Borck-Martin confirms it. Your confirmation and agreed terms apply. For a booking made through another platform, check the terms agreed there.',
        'Een zoekopdracht of aanvraag houdt geen appartement vrij. Een simulatie leidt niet tot een boeking of betaling. Bij een rechtstreekse boeking komt de overeenkomst tot stand zodra Iris Borck-Martin de boeking bevestigt. Je bevestiging en de overeengekomen voorwaarden zijn bepalend. Bij een boeking via een platform gelden de daar gemaakte afspraken.',
        'En søgning eller forespørgsel reserverer ikke en bolig. En simulering medfører hverken booking eller betaling. Ved direkte booking indgås aftalen, når Iris Borck-Martin bekræfter bookingen. Din bekræftelse og de aftalte vilkår gælder. Har du booket via en portal, så se de vilkår, du har accepteret dér.',
      ),
    ],
  },
  {
    title: t(
      'Preis und Kurabgabe',
      'Price and visitor tax',
      'Prijs en toeristenbelasting',
      'Pris og turistafgift',
    ),
    paragraphs: [
      t(
        'Für eine bis vier Nächte rechnet die Vorschau einmalig 85 € zum Grundpreis hinzu. Ab fünf Nächten entfällt dieser Betrag. Hunde, Wäsche und Babyausstattung berechnen wir je nach Auswahl. Der Preis für die Unterkunft umfasst hier diese Extras.',
        'For stays of one to four nights the estimate adds a single €85 supplement to the base price. There is no supplement for five nights or more. The accommodation subtotal includes charges for dogs, linen and baby equipment as selected.',
        'Voor één tot vier nachten telt de prijsindicatie eenmalig € 85 bij de basisprijs op. Vanaf vijf nachten vervalt dit bedrag. Kosten voor honden, linnengoed en babyspullen zijn op basis van je keuze in het verblijfstotaal opgenomen.',
        'Ved én til fire nætter lægger prisoverslaget et engangstillæg på 85 € til grundprisen. Fra fem nætter bortfalder tillægget. Prisen for opholdet omfatter de valgte tillæg for hunde, linned og babyudstyr.',
      ),
      t(
        'Die Kurabgabe für Büsum ist separat ausgewiesen. Ab 16 Jahren zählen alle abgabepflichtigen Kalendertage einschließlich Anreise und Abreise. Die Vorschau geht vom Einzug durch die Gastgeberin bei Ankunft aus. Ist ein Tarif offen, kommt der Betrag noch hinzu. Lass dir Betrag und Fälligkeit vor einer Buchung bestätigen.',
        'Büsum visitor tax is shown separately. For guests aged 16 and over, all chargeable days count, including arrival and departure. This estimate assumes collection by the host on arrival. If a rate is pending, the tax will be added later. Confirm the amount and due date before booking.',
        'De toeristenbelasting van Büsum staat apart vermeld. Vanaf 16 jaar tellen alle belaste kalenderdagen mee, ook de aankomst- en vertrekdag. De berekening gaat uit van betaling aan de gastvrouw bij aankomst. Is het tarief nog onbekend, dan komt dit bedrag er later bij. Vraag voor het boeken bevestiging van het bedrag en de betaaldatum.',
        'Turistafgiften i Büsum vises særskilt. Fra 16 år tæller alle afgiftspligtige kalenderdage med, også ankomst- og afrejsedagen. Beregningen forudsætter, at værten opkræver afgiften ved ankomst. Er taksten endnu ukendt, kommer afgiften oveni. Få beløb og betalingsfrist bekræftet inden booking.',
      ),
    ],
    links: [taxLink],
  },
  {
    title: t(
      'Zahlung an die Vermieterin',
      'Payment to the host',
      'Betaling aan de verhuurder',
      'Betaling til udlejer',
    ),
    paragraphs: [
      t(
        'Zahle die Anzahlung von 50 € innerhalb von sieben Tagen nach Bestätigung. Der Rest ist spätestens 30 Tage vor Anreise fällig. Liegt diese Frist früher, zahle bis dahin den gesamten Betrag. Bei 30 Tagen oder weniger bis zur Anreise ist der ganze Betrag sofort fällig. Üblich ist die Zahlung per Überweisung. Die Angaben dazu findest du in deiner Bestätigung.',
        'Pay the €50 deposit within seven days of confirmation. The balance is due 30 days before arrival. If that date comes first, pay in full by then. If you book 30 days or less before arrival, the full amount is due immediately. The usual method is bank transfer. Follow the instructions in your confirmation.',
        'Betaal binnen zeven dagen na bevestiging een aanbetaling van € 50. Het restant is uiterlijk 30 dagen voor aankomst verschuldigd. Valt die datum eerder, betaal dan uiterlijk op die dag het hele bedrag. Bij een boeking 30 dagen of korter voor aankomst is het totaal direct verschuldigd. Normaal betaal je per bankoverschrijving. Gebruik de gegevens uit je bevestiging.',
        'Betal 50 € i forskud senest syv dage efter bekræftelsen. Resten forfalder senest 30 dage før ankomst. Ligger den dato tidligere, skal hele beløbet være betalt til den tid. Booker du højst 30 dage før ankomst, forfalder det fulde beløb straks. Normalt betaler du via bankoverførsel. Følg anvisningerne i din bekræftelse.',
      ),
    ],
  },
  {
    title: t(
      'Stornierung und Nichtanreise',
      'Cancellation and no-show',
      'Annuleren of niet komen opdagen',
      'Afbestilling og udeblivelse',
    ),
    paragraphs: [
      t(
        'Storniere schriftlich, etwa per E-Mail. Entscheidend ist, wann deine Nachricht bei mir eingeht. Die Übersicht folgt den veröffentlichten Bedingungen vom 30. Januar 2026. Bis einschließlich 30 Tage vor Anreise ist die Stornierung kostenfrei. Stornierst du 29 bis 15 Tage vor der Anreise, fallen 50 % an. Bei 14 Tagen oder weniger sowie bei Nichtanreise sind es 90 %.',
        'Cancel in writing, for example by email. What matters is when I receive your message. The summary follows the terms published on 30 January 2026. Cancellation is free at least 30 days before arrival. The charge is 50% from 29 to 15 days before arrival and 90% from 14 days before arrival or if you do not arrive.',
        'Annuleer schriftelijk, bijvoorbeeld per e-mail. Het moment waarop ik je bericht ontvang telt. Het overzicht volgt de gepubliceerde voorwaarden van 30 januari 2026. Tot en met 30 dagen voor aankomst annuleer je gratis. Van 29 tot en met 15 dagen betaal je 50%. Vanaf 14 dagen voor aankomst of als je niet komt, betaal je 90%.',
        'Afbestil skriftligt, fx via e-mail. Det afgørende er, hvornår jeg modtager beskeden. Oversigten følger de offentliggjorte vilkår af 30. januar 2026. Du kan afbestille gratis til og med 30 dage før ankomst. Fra 29 til og med 15 dage før ankomst betaler du 50 %. Ved 14 dage eller mindre og ved udeblivelse betaler du 90 %.',
      ),
      t(
        'Für die Berechnung nehmen wir den Unterkunftspreis einschließlich Zuschlag und gewählter Extras ohne Kurabgabe an. Lass dir die Berechnungsgrundlage und die Stornoregel vorab bestätigen. Einnahmen aus einer erneuten Vermietung für denselben Zeitraum werden nach Abzug möglicher zusätzlicher Kosten angerechnet.',
        'The estimate uses the accommodation price including supplements and selected extras, excluding visitor tax. Confirm the calculation basis and cancellation terms before booking. If the apartment is re-let for the same dates, the proceeds less any additional costs reduce your charge.',
        'De berekening gaat uit van de prijs inclusief toeslag en gekozen extra’s, exclusief toeristenbelasting. Laat de berekeningsgrondslag en de annuleringsvoorwaarden vooraf bevestigen. Bij nieuwe verhuur voor dezelfde periode trekken we de opbrengst na eventuele extra kosten van de annuleringskosten af.',
        'Beregningen tager udgangspunkt i opholdsprisen med tillæg og valgte ekstraydelser, uden turistafgift. Få beregningsgrundlag og afbestillingsvilkår bekræftet på forhånd. Udlejes boligen igen i samme periode, modregnes indtægten efter eventuelle ekstraudgifter.',
      ),
    ],
  },
  {
    title: t('Während deines Aufenthalts', 'During your stay', 'Tijdens je verblijf', 'Under opholdet'),
    paragraphs: [
      t(
        'Die Wohnung steht der bestätigten Reisegruppe für den Urlaub zur Verfügung. Zusätzliche Gäste oder Hunde sprich bitte vorher ab. Partys und Veranstaltungen sind nicht erlaubt. Halte die Hausordnung ein und melde mir Schäden oder Mängel gleich. Anreise ab 15 Uhr, Abreise bis 10 Uhr, andere Zeiten nach Absprache.',
        'The apartment is for holiday use by the guests named in the confirmation. Ask about extra guests or dogs in advance. Parties and events are not allowed. Follow the house rules and tell me about damage or defects promptly. Check in from 3 pm and check out by 10 am unless agreed otherwise.',
        'Het appartement is bestemd voor het vakantieverblijf van de bevestigde reisgroep. Overleg vooraf over extra gasten of honden. Feesten en evenementen zijn niet toegestaan. Houd je aan de huisregels en meld schade of gebreken direct. Inchecken vanaf 15.00 uur en uitchecken tot 10.00 uur, tenzij anders afgesproken.',
        'Boligen er beregnet til ferie for det aftalte antal gæster. Aftal ekstra gæster eller hunde med mig på forhånd. Fester og arrangementer er ikke tilladt. Følg husordenen, og giv mig straks besked om skader eller mangler. Indtjekning fra kl. 15 og udtjekning senest kl. 10, medmindre andet er aftalt.',
      ),
    ],
  },
]

const legal: Section[] = [
  {
    title: t(
      'Anbieterin gemäß § 5 DDG',
      'Service provider under § 5 DDG',
      'Aanbieder volgens § 5 DDG',
      'Udbyder i henhold til § 5 DDG',
    ),
    paragraphs: [
      t(
        'Haus Aquamarin, Vermietung von Ferienwohnungen',
        'Haus Aquamarin, holiday apartment rentals',
        'Haus Aquamarin, verhuur van vakantieappartementen',
        'Haus Aquamarin, udlejning af ferieboliger',
      ),
    ],
    showContact: true,
  },
  {
    title: t(
      'Umsatzsteuer und Redaktion',
      'VAT and editorial responsibility',
      'Btw en redactionele verantwoordelijkheid',
      'Moms og redaktionelt ansvar',
    ),
    paragraphs: [
      t(
        'Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: DE340109304.',
        'VAT identification number under § 27a UStG: DE340109304.',
        'Btw-identificatienummer volgens § 27a UStG: DE340109304.',
        'Momsnummer i henhold til § 27a UStG: DE340109304.',
      ),
      t(
        'Redaktionell verantwortlich gemäß § 18 Abs. 2 MStV ist Iris Borck-Martin, Anschrift wie oben.',
        'Iris Borck-Martin is responsible for editorial content under § 18(2) MStV, at the address above.',
        'Iris Borck-Martin is redactioneel verantwoordelijk volgens § 18 lid 2 MStV, bereikbaar op bovenstaand adres.',
        'Iris Borck-Martin er redaktionelt ansvarlig i henhold til § 18, stk. 2, MStV på ovenstående adresse.',
      ),
    ],
  },
  {
    title: t(
      'Verbraucherstreitbeilegung',
      'Consumer dispute resolution',
      'Beslechting van consumentengeschillen',
      'Forbrugertvister',
    ),
    paragraphs: [
      t(
        'Ich bin weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
        'I am neither required nor willing to participate in dispute resolution proceedings before a consumer arbitration body.',
        'Ik ben niet verplicht en niet bereid om deel te nemen aan een procedure bij een geschillencommissie voor consumenten.',
        'Jeg er hverken forpligtet til eller indstillet på at deltage i en tvistbilæggelsesprocedure ved et forbrugerklagenævn.',
      ),
    ],
  },
  {
    title: t('Bildnachweise', 'Photo credits', 'Fotoverantwoording', 'Fotokreditering'),
    paragraphs: [
      t(
        'Fotografien von Iris Borck-M.',
        'Photographs by Iris Borck-M.',
        'Foto’s van Iris Borck-M.',
        'Fotos af Iris Borck-M.',
      ),
    ],
  },
]

const privacy: Section[] = [
  {
    title: t(
      'Wer für deine Daten verantwortlich ist',
      'Who is responsible for your data',
      'Wie verantwoordelijk is voor je gegevens',
      'Hvem er dataansvarlig?',
    ),
    showContact: true,
    paragraphs: [],
  },
  {
    title: t(
      'Website und Reiseauswahl',
      'Website and trip details',
      'Website en reiskeuze',
      'Hjemmeside og rejsevalg',
    ),
    paragraphs: [
      t(
        'Für die sichere Auslieferung der Website verarbeitet der Server technische Angaben wie IP-Adresse, Zeitpunkt und angeforderte Seite. Grundlage ist unser berechtigtes Interesse am sicheren Betrieb nach Art. 6 Abs. 1 lit. f DSGVO.',
        'To deliver the website securely, the server processes technical details such as IP address, time and page requested. This is based on our legitimate interest in secure operation under Art. 6(1)(f) GDPR.',
        'De server verwerkt technische gegevens zoals IP-adres, tijdstip en opgevraagde pagina om de website veilig aan te bieden. Dit gebeurt op grond van ons gerechtvaardigd belang bij een veilige werking volgens art. 6 lid 1 onder f AVG.',
        'For at levere hjemmesiden sikkert behandler serveren tekniske oplysninger som IP-adresse, tidspunkt og den ønskede side. Grundlaget er vores legitime interesse i sikker drift efter GDPR art. 6, stk. 1, litra f.',
      ),
      t(
        'Damit du deine Auswahl beim Seitenwechsel behältst, speichert der Browser Reisedaten, Personenzahlen und Extras für diesen Tab. Du kannst sie durch Löschen der Websitedaten entfernen. Für die Verfügbarkeit erhält der Hausdienst bei einer Live-Abfrage nur den Zeitraum und die Zahl der regulären Schlafplätze. Die Anfrage wird über Smoobu geprüft. Für die Preisberechnung genügen Anzahlen, auch bei Ermäßigungen. Bitte gib keine Gesundheitsdaten an. Rechtsgrundlagen sind Art. 6 Abs. 1 lit. b DSGVO und § 25 Abs. 2 Nr. 2 TDDDG.',
        'The browser keeps dates, guest counts and extras in this tab as you move between pages. Clear site data to remove them. A live availability check sends only dates and the regular bed count to the property service, which checks Smoobu. The price calculation needs counts only, including for discounts. Please do not enter health information. Legal bases are Art. 6(1)(b) GDPR and § 25(2) no. 2 TDDDG.',
        'Je browser bewaart reisdata, aantallen gasten en extra’s in dit tabblad als je van pagina wisselt. Je kunt ze verwijderen door de sitegegevens te wissen. Bij een actuele beschikbaarheidscontrole ontvangt de dienst van Haus Aquamarin alleen de data en het aantal gewone slaapplaatsen. De controle loopt via Smoobu. Ook voor kortingen zijn alleen aantallen nodig. Geef geen medische gegevens op. Grondslagen zijn art. 6 lid 1 onder b AVG en § 25 lid 2 nr. 2 TDDDG.',
        'Browseren gemmer datoer, antal gæster og tilvalg i denne fane, mens du skifter side. Du kan fjerne dem ved at slette webstedsdata. Ved en liveforespørgsel modtager husets tjeneste kun datoerne og antallet af almindelige sovepladser og tjekker ledighed via Smoobu. Til prisberegningen er antal nok, også ved rabat. Angiv ingen helbredsoplysninger. Grundlaget er GDPR art. 6, stk. 1, litra b, og § 25, stk. 2, nr. 2, TDDDG.',
      ),
    ],
  },
  {
    title: t(
      'Anfragen und Simulation',
      'Enquiries and simulation',
      'Aanvragen en simulatie',
      'Forespørgsler og simulering',
    ),
    paragraphs: [
      t(
        'Für deine Anfrage nutzen wir Name, E-Mail, Nachricht und gegebenenfalls Telefonnummer. Ohne Rückkanal können wir dir nicht antworten. Beim aktiven Formular unterstützt IONOS die Zustellung. Nach der Bearbeitung löschen wir nicht mehr benötigte Daten, soweit wir sie nicht gesetzlich aufbewahren müssen (Art. 6 Abs. 1 lit. b, c und f DSGVO).',
        'We use your name, email, message and optional phone number to handle enquiries. We need a way to reply. IONOS handles delivery when the live form is enabled. We delete data no longer needed after handling your enquiry, subject to statutory retention duties (Art. 6(1)(b), (c) and (f) GDPR).',
        'We gebruiken je naam, e-mail, bericht en eventueel telefoonnummer om je aanvraag te behandelen. Zonder contactmogelijkheid kunnen we niet antwoorden. IONOS verzorgt de bezorging bij het actieve formulier. Na afhandeling verwijderen we overbodige gegevens, tenzij we ze wettelijk moeten bewaren (art. 6 lid 1 onder b, c en f AVG).',
        'Vi bruger navn, e-mail, besked og eventuelt telefonnummer til at behandle din forespørgsel. Vi har brug for en kontaktmulighed for at svare. IONOS hjælper med leveringen, når formularen er aktiv. Efter behandling sletter vi oplysninger, vi ikke længere har brug for, medmindre loven kræver opbevaring (GDPR art. 6, stk. 1, litra b, c og f).',
      ),
      t(
        'In der Vorschau versendet das Formular keine E-Mails. Verwende ausschließlich Testdaten. Zur Fehlerprüfung speichert die Simulation Reiseauswahl, Preis und Vorgangsnummer in einer lokalen Testdatenbank. Namen und Kontaktdaten werden dort nicht gespeichert. Es wird keine Zahlung ausgelöst.',
        'The preview form sends no email. Use test data only. For troubleshooting, the simulation stores trip details, prices and a reference in a local test database. It stores no names or contact details and takes no payment.',
        'Het formulier in de proefversie verstuurt geen e-mail. Gebruik alleen testgegevens. Voor foutcontrole bewaart de simulatie reisgegevens, prijzen en een referentie in een lokale testdatabase, zonder namen of contactgegevens. Er vindt geen betaling plaats.',
        'Formularen i prøveversionen sender ingen e-mail. Brug kun testdata. Til fejlfinding gemmer simuleringen rejsevalg, priser og referencenummer i en lokal testdatabase uden navne og kontaktoplysninger. Der opkræves ingen betaling.',
      ),
    ],
  },
  {
    title: t(
      'Freiwillige Statistik und externe Links',
      'Optional statistics and external links',
      'Vrijwillige statistieken en externe links',
      'Frivillig statistik og eksterne links',
    ),
    paragraphs: [
      t(
        'Nur mit deiner Einwilligung zählen wir über eine Sitzungskennung, wie oft Gäste suchen, Treffer erhalten, eine Wohnung auswählen und den Abschluss beginnen. Wir speichern die Kennung als Hashwert, dazu den Tag und die Zähler. Bei bestätigten Buchungen kann ein Prüfwert der Buchungsnummer hinzukommen. Nach 30 Tagen werden diese Daten beim nächsten Zugriff gelöscht. Reise- und Kontaktdaten sowie Ermäßigungsgründe bleiben außen vor. Du kannst die Einwilligung jederzeit unten auf der Seite für die Zukunft widerrufen (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG).',
        'Only with your consent do we use a session identifier to count searches, results, apartment choices and starts of the booking process. We store a hash of the session identifier, the day and counters, and a reference hash for confirmed bookings where applicable. These records are deleted on the next access after 30 days. Statistics exclude trip and contact details and reasons for discounts. You can withdraw consent for future processing at any time at the bottom of the page (Art. 6(1)(a) GDPR, § 25(1) TDDDG).',
        'Alleen met jouw toestemming tellen we via een sessiecode hoe vaak gasten zoeken, resultaten krijgen, een appartement kiezen en de boeking starten. We bewaren een hash van de sessiecode, de dag, tellers en eventueel een hash van de referentie bij bevestigde boekingen. Na 30 dagen worden deze gegevens bij het volgende gebruik gewist. Reisgegevens, contactgegevens en redenen voor korting blijven buiten de statistieken. Je kunt je toestemming voor de toekomst op elk moment onderaan de pagina intrekken (art. 6 lid 1 onder a AVG, § 25 lid 1 TDDDG).',
        'Kun med dit samtykke bruger vi et sessions-id til at tælle søgninger, resultater, boligvalg og påbegyndte bookinger. Vi gemmer en hashværdi af sessions-id’et, dato og tællere samt eventuelt en hashværdi af bekræftede bookingreferencer. Data slettes ved næste adgang efter 30 dage. Rejsevalg, kontaktoplysninger og årsager til rabat indgår ikke i statistikken. Du kan til enhver tid trække samtykket tilbage nederst på siden med virkning fremadrettet (GDPR art. 6, stk. 1, litra a, § 25, stk. 1, TDDDG).',
      ),
      t(
        'Öffnest du einen externen Link, etwa zu Google Maps oder WhatsApp, verarbeitet der jeweilige Anbieter deine Verbindungsdaten nach seinen eigenen Datenschutzregeln.',
        'When you follow an external link, for example to Google Maps or WhatsApp, the provider processes connection data under its own privacy policy.',
        'Open je een externe link, bijvoorbeeld naar Google Maps of WhatsApp, dan verwerkt de aanbieder je verbindingsgegevens volgens zijn eigen privacybeleid.',
        'Når du åbner et eksternt link, fx til Google Maps eller WhatsApp, behandler udbyderen dine forbindelsesoplysninger efter sin egen privatlivspolitik.',
      ),
    ],
  },
  {
    title: t('Deine Rechte', 'Your rights', 'Je rechten', 'Dine rettigheder'),
    paragraphs: [
      t(
        'Du kannst nach Maßgabe der DSGVO Auskunft, Berichtigung, Löschung, Einschränkung und Datenübertragung verlangen sowie einer Verarbeitung aufgrund berechtigter Interessen widersprechen. Wende dich dafür an Iris. Du kannst dich bei einer Datenschutzaufsicht beschweren, etwa in Schleswig-Holstein.',
        'Under the GDPR you may request access, correction, erasure, restriction and portability and object to processing based on legitimate interests. Contact Iris to exercise your rights. You can also complain to a data protection authority, such as the one in Schleswig-Holstein.',
        'Op grond van de AVG kun je vragen om inzage, correctie, verwijdering, beperking en overdracht van gegevens. Je kunt bezwaar maken tegen verwerking op basis van gerechtvaardigd belang. Neem hiervoor contact op met Iris. Je kunt ook een klacht indienen bij een toezichthouder, bijvoorbeeld in Sleeswijk-Holstein.',
        'Efter GDPR kan du bede om indsigt, rettelse, sletning, begrænsning og dataportabilitet samt gøre indsigelse mod behandling baseret på legitime interesser. Kontakt Iris for at bruge dine rettigheder. Du kan også klage til en tilsynsmyndighed, fx i Slesvig-Holsten.',
      ),
    ],
    links: [
      {
        href: 'https://www.datenschutzzentrum.de/',
        label: t(
          'Datenschutzaufsicht Schleswig-Holstein',
          'Data protection authority for Schleswig-Holstein',
          'Toezichthouder in Sleeswijk-Holstein',
          'Datatilsyn i Slesvig-Holsten',
        ),
      },
    ],
  },
]

const previewPrivacy: Section[] = [
  privacy[0],
  {
    title: t(
      'Vorschau auf GitHub Pages',
      'Preview on GitHub Pages',
      'Voorbeeld op GitHub Pages',
      'Forhåndsvisning på GitHub Pages',
    ),
    paragraphs: [
      t(
        'GitHub liefert diese Vorschau aus und protokolliert dafür deine IP-Adresse zu Sicherheitszwecken.',
        'GitHub hosts this preview and logs your IP address for security purposes.',
        'GitHub host deze voorbeeldsite en registreert je IP-adres voor beveiligingsdoeleinden.',
        'GitHub hoster denne forhåndsvisning og registrerer din IP-adresse af sikkerhedshensyn.',
      ),
      t(
        'Suche und Buchung verwenden Beispieldaten. Deine Auswahl bleibt im Sitzungsspeicher dieses Browser-Tabs. Du kannst sie durch Löschen der Websitedaten entfernen. Die Vorschau übermittelt keine Reisedaten, erfasst keine Nutzungsstatistik und nimmt keine Buchungen oder Zahlungen an.',
        'Search and booking use sample data. Your choices stay in this tab’s session storage. Clear the site data to remove them. This preview does not transmit trip details, collect usage statistics or accept bookings or payments.',
        'Zoeken en boeken werkt met voorbeeldgegevens. Je keuzes blijven in de sessieopslag van dit tabblad. Je kunt ze verwijderen door de websitegegevens te wissen. Dit voorbeeld verstuurt geen reisgegevens, verzamelt geen gebruiksstatistieken en accepteert geen boekingen of betalingen.',
        'Søgning og booking bruger eksempeldata. Dine valg gemmes i denne fanes sessionslager. Du kan fjerne dem ved at slette webstedsdata. Forhåndsvisningen sender ingen rejseoplysninger, indsamler ingen brugsstatistik og modtager hverken bookinger eller betalinger.',
      ),
      t(
        'Telefon, E-Mail und WhatsApp öffnen echte Kontaktwege. Wenn du einen externen Link öffnest, gelten die Datenschutzhinweise des jeweiligen Anbieters.',
        'Phone, email and WhatsApp links open real contact channels. External sites have their own privacy policies.',
        'Telefoon, e-mail en WhatsApp openen echte contactkanalen. Voor externe websites geldt het privacybeleid van de aanbieder.',
        'Telefon, e-mail og WhatsApp åbner rigtige kontaktkanaler. Eksterne hjemmesider har deres egne privatlivspolitikker.',
      ),
    ],
    links: [
      {
        label: t(
          'Datenschutzerklärung von GitHub',
          'GitHub Privacy Statement',
          'Privacyverklaring van GitHub',
          'GitHubs privatlivspolitik',
        ),
        href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
      },
    ],
  },
  privacy[privacy.length - 1],
]
export const sections: Record<InfoPage, Section[]> = {
  guide,
  arrival,
  longstay,
  faq,
  terms,
  privacy: pages ? previewPrivacy : privacy,
  legal,
}

export const walkTitle = t(
  'Zu Fuß ab Haus Aquamarin',
  'On foot from Haus Aquamarin',
  'Te voet vanaf Haus Aquamarin',
  'Til fods fra Haus Aquamarin',
)
export const walkNote = t(
  'Entfernungen und Gehzeiten sind Richtwerte.',
  'Distances and walking times are approximate.',
  'Afstanden en looptijden zijn bij benadering.',
  'Afstande og gåtider er vejledende.',
)
export const country = t('Deutschland', 'Germany', 'Duitsland', 'Tyskland')
