import type { InfoPage, Local, Page, Slug } from '../lib/contract'
import { pages } from '../lib/routes'
import { policy } from '../lib/policy'

const t = (de: string, en: string, nl: string, da: string): Local => ({ de, en, nl, da })

export const infoMeta: Record<InfoPage, { title: Local; description: Local }> = {
  about: {
    title: t(
      'Über mich · Iris Borck-Martin',
      'About me · Iris Borck-Martin',
      'Over mij · Iris Borck-Martin',
      'Om mig · Iris Borck-Martin',
    ),
    description: t(
      'Lerne Iris Borck-Martin und ihre Hündin Mia kennen. Deine Gastgeberin im Haus Aquamarin in Büsum hilft dir bei der Wohnungswahl und erzählt vom Meeresschutz.',
      'Meet Iris Borck-Martin, your host at Haus Aquamarin in Büsum, and her dog Mia. Find the right apartment and learn why protecting the sea matters to Iris.',
      'Maak kennis met Iris Borck-Martin, je gastvrouw in Haus Aquamarin in Büsum, en haar hond Mia. Iris helpt je kiezen en vertelt waarom ze de zee wil beschermen.',
      'Mød Iris Borck-Martin, din vært på Haus Aquamarin i Büsum, og hendes hund Mia. Iris hjælper dig med at vælge lejlighed og fortæller om at passe på havet.',
    ),
  },
  guide: {
    title: t(
      'Büsum ab der Haustür',
      'Büsum on your doorstep',
      'Büsum vanaf je voordeur',
      'Büsum lige uden for døren',
    ),
    description: t(
      'Entdecke 25 Ausflugsziele in und um Büsum auf der interaktiven Karte. Merke dir deine Favoriten und finde die passenden Wege ab Haus Aquamarin.',
      'Explore 25 places in and around Büsum on an interactive map. Save your favourites and plan your trips from Haus Aquamarin.',
      'Ontdek 25 uitstapjes in en rond Büsum op de interactieve kaart. Bewaar je favorieten en plan je route vanuit Haus Aquamarin.',
      'Find 25 udflugtsmål i og omkring Büsum på det interaktive kort. Gem dine favoritter, og planlæg turen fra Haus Aquamarin.',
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
      'Welche Daten wir bei Suche, Kontakt und Buchung verwenden, was dein Browser speichert und welche Rechte du hast.',
      'How we use your data for searches, enquiries and bookings, what your browser stores and what rights you have.',
      'Hoe we je gegevens gebruiken bij het zoeken, contact en boeken, wat je browser bewaart en welke rechten je hebt.',
      'Hvilke oplysninger vi bruger ved søgning, kontakt og booking, hvad din browser gemmer, og hvilke rettigheder du har.',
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
  host: t('Deine Gastgeberin', 'Your host', 'Je gastvrouw', 'Din vært'),
  hello: t('Moin, ich bin Iris.', 'Hello, I’m Iris.', 'Hoi, ik ben Iris.', 'Hej, jeg hedder Iris.'),
  irisPhoto: t(
    'Iris Borck-Martin mit ihrer Hündin Mia',
    'Iris Borck-Martin with her dog Mia',
    'Iris Borck-Martin met haar hond Mia',
    'Iris Borck-Martin med sin hund Mia',
  ),
  introduction: t(
    'Schön, dass du da bist! Ich bin Iris Borck-Martin, deine Gastgeberin im Haus Aquamarin. Die kleine Nase auf dem Foto gehört meiner Hündin Mia.',
    'I’m glad you found us! I’m Iris Borck-Martin, your host at Haus Aquamarin. That little nose in the photo belongs to my dog Mia.',
    'Wat leuk dat je er bent! Ik ben Iris Borck-Martin, je gastvrouw in Haus Aquamarin. Dat kleine neusje op de foto is van mijn hond Mia.',
    'Hvor er det dejligt, at du har fundet vej hertil! Jeg hedder Iris Borck-Martin og er din vært på Haus Aquamarin. Den lille snude på billedet tilhører min hund Mia.',
  ),
  invitation: t(
    'Vielleicht weißt du schon, wann es dich ans Meer zieht, aber noch nicht, welche meiner sieben Wohnungen zu euch passt. Erzähl mir ein bisschen von euch. Dann schauen wir gemeinsam.',
    'Perhaps you’ve picked a date for your trip to the sea but aren’t sure which of my seven apartments will suit you. Tell me a little about your plans and we’ll work it out together.',
    'Misschien weet je al wanneer je naar zee wilt, maar nog niet welk van mijn zeven appartementen bij jullie past. Vertel me iets over jullie plannen, dan kijken we samen.',
    'Måske ved du allerede, hvornår du vil til havet, men er i tvivl om, hvilken af mine syv lejligheder der passer til jer. Fortæl mig lidt om jeres planer, så finder vi ud af det sammen.',
  ),
  personalContact: t(
    'Schreib mir gerne',
    'Send me a message',
    'Stuur me gerust een bericht',
    'Skriv gerne til mig',
  ),
  signature: t(
    'Mit maritimen Grüßen',
    'Warm wishes from the coast',
    'Hartelijke groeten van de kust',
    'Varme hilsner fra kysten',
  ),
  fontLicences: t('Schriftlizenzen', 'Font licences', 'Lettertypelicenties', 'Skrifttypelicenser'),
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

const about: Section[] = [
  {
    title: t(
      'Bei mir ist Platz für dich',
      'You’re welcome here',
      'Je bent hier welkom',
      'Her er plads til dig',
    ),
    paragraphs: [
      t(
        'Ob du allein an die Nordsee kommst, mit deinem Lieblingsmenschen oder mit der ganzen Familie, du bist herzlich willkommen. Mir ist wichtig, dass du dich bei mir wohlfühlst, ganz gleich, woher du kommst, wie alt du bist oder wie du lebst.',
        'Whether it’s a few days by yourself, time with someone special or a trip with the whole family, you’re welcome here. I want you to feel at home, whatever your age, background or way of life.',
        'Of je nu alleen naar de Noordzee komt, met je lief of met de hele familie, je bent van harte welkom. Ik wil graag dat je je thuis voelt, ongeacht je afkomst, je leeftijd of hoe je leeft.',
        'Uanset om du kommer alene, med én du holder af eller med hele familien, er du hjertelig velkommen. Jeg ønsker, at du føler dig hjemme her, uanset hvor du kommer fra, hvor gammel du er, eller hvordan du lever.',
      ),
      t(
        'Manchmal macht eine einzige Stufe den Unterschied. Wenn Treppen für dich oder deinen Hund schwierig sind oder du wissen möchtest, wo noch ein Kinderbett hinpasst, frag mich gern vor der Buchung.',
        'Even a single step can make a difference. If you or your dog find stairs tricky, or you need to know where a cot would fit, just ask me before you book.',
        'Soms maakt één opstapje al verschil. Zijn trappen lastig voor jou of je hond? Of wil je weten waar een kinderbedje past? Vraag het me gerust voordat je boekt.',
        'Nogle gange gør et enkelt trin en forskel. Hvis du eller din hund har svært ved trapper, eller du gerne vil vide, hvor der er plads til en barneseng, så spørg mig endelig inden du booker.',
      ),
    ],
    links: [{ page: 'apartments', label: infoLabels.homes }],
  },
  {
    title: t(
      'Die Nordsee liegt mir am Herzen',
      'The North Sea is close to my heart',
      'De Noordzee ligt me na aan het hart',
      'Vesterhavet ligger mit hjerte nær',
    ),
    paragraphs: [
      t(
        'Wenn du in Büsum über den Deich gehst, liegt das Wattenmeer direkt vor dir. Dass wir diesen besonderen Ort mit all seinen Tieren schützen, ist mir als Gastgeberin wichtig. Drei Projekte zum Schutz der Meere möchte ich dir ans Herz legen.',
        'Walk over the dyke in Büsum and you’re looking out over the Wadden Sea. As your host, I care about protecting this special place and the wildlife that lives here. There are three marine conservation projects I’d love you to get to know.',
        'Loop in Büsum de dijk op en de Waddenzee ligt voor je. Als gastvrouw vind ik het belangrijk om deze bijzondere plek en de dieren die hier leven te beschermen. Graag laat ik je kennismaken met drie projecten die zich voor de zee inzetten.',
        'Når du går op på diget i Büsum, ligger Vadehavet lige foran dig. Som vært er det vigtigt for mig at passe på dette særlige sted og dyrene her. Jeg vil gerne fortælle dig om tre projekter, der beskytter havet.',
      ),
    ],
    links: [
      {
        label: t('Mission Erde', 'Mission Erde', 'Mission Erde', 'Mission Erde'),
        href: 'https://missionerde.de/',
      },
      {
        label: t('Heroes of the Sea', 'Heroes of the Sea', 'Heroes of the Sea', 'Heroes of the Sea'),
        href: 'https://www.heroesofthesea.com/',
      },
      {
        label: t(
          'Captain Paul Watson Foundation Germany',
          'Captain Paul Watson Foundation Germany',
          'Captain Paul Watson Foundation Germany',
          'Captain Paul Watson Foundation Germany',
        ),
        href: 'https://www.cpwf.de/',
      },
    ],
  },
]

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

const { extrasCents, shortStayMaxNights, payment, cancellation, cutoffHourBerlin, tax } = policy
const noFeeFrom = shortStayMaxNights + 1
const balanceDays = payment.balanceDaysBeforeArrival
const depositDays = payment.daysAfterConfirmation
const freeDays = cancellation.freeDaysBeforeArrival
const chargedDays = freeDays - 1
const { latePercent } = cancellation
const amount = (cents: number) => {
  const format = (lang: string) =>
    new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: cents % 100 ? 2 : 0,
    }).format(cents / 100)
  return t(format('de'), format('en-IE'), format('nl'), format('da'))
}
const deposit = amount(payment.depositCents)
const firstDog = amount(extrasCents.firstDog)
const additionalDog = amount(extrasCents.secondDog)
const linen = amount(extrasCents.linen)
const towels = amount(extrasCents.towels)
const cot = amount(extrasCents.cot)
const chair = amount(extrasCents.chair)
const shortFee = amount(extrasCents.short)

const transferTerms = {
  'bank-transfer': t(
    `Du überweist ${deposit.de} innerhalb von ${depositDays} Tagen nach Bestätigung. Der Rest ist ${balanceDays} Tage vor Anreise fällig. Kommt diese Frist zuerst, zahlst du bis dahin alles. Bei höchstens ${balanceDays} Tagen bis zur Anreise ist der Aufenthalt sofort fällig.`,
    `Pay a ${deposit.en} deposit by bank transfer within ${depositDays} days of confirmation. The balance is due ${balanceDays} days before arrival. If that date comes first, pay in full by then. If you book ${balanceDays} days or less before arrival, payment is due immediately.`,
    `Maak binnen ${depositDays} dagen na bevestiging een aanbetaling van ${deposit.nl} over. Het restant betaal je ${balanceDays} dagen voor aankomst. Valt die datum eerder, betaal dan uiterlijk op die dag het hele bedrag. Bij een boeking ${balanceDays} dagen of korter voor aankomst is het totaal direct verschuldigd.`,
    `Overfør ${deposit.da} i forskud senest ${depositDays} dage efter bekræftelsen. Resten forfalder ${balanceDays} dage før ankomst. Ligger den dato tidligere, skal hele beløbet være betalt til den tid. Booker du højst ${balanceDays} dage før ankomst, forfalder det fulde beløb straks.`,
  ),
}[payment.method]
const cancellationTerms = t(
  `Bis einschließlich ${freeDays} Tage vor Anreise stornierst du kostenlos. Ab ${chargedDays} Tagen vor Anreise und bei Nichtanreise zahlst du ${latePercent} % des Aufenthalts einschließlich Zuschlägen und Extras, ohne Kurabgabe.`,
  `Cancellation is free at least ${freeDays} days before arrival. If you cancel ${chargedDays} days or less before arrival or do not arrive, you pay ${latePercent}% of the stay including fees and extras, excluding visitor tax.`,
  `Tot en met ${freeDays} dagen voor aankomst annuleer je gratis. Bij annulering ${chargedDays} dagen of korter voor aankomst of als je niet komt, betaal je ${latePercent}% van de verblijfskosten inclusief toeslagen en extra’s, exclusief toeristenbelasting.`,
  `Du kan afbestille gratis til og med ${freeDays} dage før ankomst. Afbestiller du ${chargedDays} dage eller mindre før ankomst, eller udebliver du, betaler du ${latePercent} % af opholdets pris med tillæg og tilvalg, uden turistafgift.`,
)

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
        `Der erste Hund kostet ${firstDog.de} pro Aufenthalt, jeder weitere ${additionalDog.de} zusätzlich. Gib bitte alle Hunde bei der Suche an. Bernstein und Saphir liegen im Erdgeschoss. Am Eingang von Bernstein gibt es eine Stufe.`,
        `The first dog costs ${firstDog.en} per stay. Each additional dog costs ${additionalDog.en}. Include all dogs in your search. Bernstein and Saphir are on the ground floor. There’s one step at the entrance to Bernstein.`,
        `De eerste hond kost ${firstDog.nl} per verblijf. Voor elke volgende hond betaal je ${additionalDog.nl} extra. Geef alle honden op bij het zoeken. Bernstein en Saphir liggen op de begane grond. Bij de ingang van Bernstein is één trede.`,
        `Den første hund koster ${firstDog.da} pr. ophold. Hver ekstra hund koster ${additionalDog.da}. Tag alle hunde med i søgningen. Bernstein og Saphir ligger i stueplan. Der er ét trin ved indgangen til Bernstein.`,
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
        `Ja. Für mitgebrachte Wäsche zahlst du nichts. Bettwäsche kannst du für ${linen.de} pro Person und Handtücher für ${towels.de} pro Satz dazubuchen. Auf Anfrage bekommst du ein Babybett für ${cot.de} und einen Hochstuhl für ${chair.de} pro Aufenthalt.`,
        `Yes, at no extra charge. You can also add bed linen at ${linen.en} per person and towels at ${towels.en} per set. On request, you can have a cot for ${cot.en} and a high chair for ${chair.en} per stay.`,
        `Ja, dat kan zonder extra kosten. Je kunt ook beddengoed voor ${linen.nl} per persoon en handdoeken voor ${towels.nl} per set bijboeken. Een kinderbedje voor ${cot.nl} en een kinderstoel voor ${chair.nl} per verblijf zijn op aanvraag beschikbaar.`,
        `Ja, uden ekstra betaling. Du kan også vælge sengetøj til ${linen.da} pr. person og håndklæder til ${towels.da} pr. sæt. Du kan spørge om en barneseng til ${cot.da} og en høj stol til ${chair.da} pr. ophold.`,
      ),
    ],
  },
  {
    title: t(
      `Wann lohnt sich eine weitere Nacht?`,
      `When could an extra night save me money?`,
      `Wanneer kan een extra nacht goedkoper zijn?`,
      `Hvornår kan en ekstra nat betale sig?`,
    ),
    paragraphs: [
      t(
        `Für 1 bis ${shortStayMaxNights} Nächte zahlst du einmalig ${shortFee.de} zusätzlich. Ab ${noFeeFrom} Nächten entfällt der Zuschlag. Vergleiche beide Preise. Die zusätzliche Nacht und ein weiterer Tag Kurabgabe zählen mit.`,
        `There is a one-off ${shortFee.en} supplement for stays of 1 to ${shortStayMaxNights} nights. It no longer applies from ${noFeeFrom} nights. Compare both totals, allowing for the extra night and another day of visitor tax.`,
        `Voor 1 tot en met ${shortStayMaxNights} nachten geldt een eenmalige toeslag van ${shortFee.nl}. Vanaf ${noFeeFrom} nachten vervalt die. Vergelijk beide totaalprijzen en houd rekening met de prijs van de extra nacht en een dag extra toeristenbelasting.`,
        `Ved 1 til ${shortStayMaxNights} nætter betaler du et tillæg på ${shortFee.da} én gang. Fra ${noFeeFrom} nætter bortfalder tillægget. Sammenlign de to priser inklusive den ekstra nat og turistafgift for en ekstra dag.`,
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
        `Ruf mich bitte an, wenn du noch heute kommen möchtest. Für morgen klären wir die Anfrage nach ${cutoffHourBerlin} Uhr Ortszeit ebenfalls persönlich. So kann ich prüfen, ob die Wohnung rechtzeitig für dich bereit ist.`,
        `Please call me if you want to arrive today or if it’s past ${cutoffHourBerlin}:00 local time and you’d like to arrive tomorrow. I’ll check whether I can have the apartment ready in time.`,
        `Bel me even als je vandaag nog wilt komen. Wil je morgen aankomen en is het al na ${cutoffHourBerlin}.00 uur lokale tijd? Bel me dan ook. Dan ga ik na of het appartement op tijd klaar is.`,
        `Ring til mig, hvis du vil komme i dag. Det gælder også efter kl. ${cutoffHourBerlin} lokal tid, hvis du vil ankomme i morgen. Så kan jeg se, om boligen kan være klar til dig i tide.`,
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
        `Haus Aquamarin stellt die Gästekarte aus. Für die Kurabgabe in Büsum zählen auch An- und Abreisetag. Kinder unter ${tax.minimumAge} Jahren sind befreit. Bei einer Ermäßigung kläre die Nachweise bitte direkt mit mir, ohne sensible Unterlagen ins Kontaktformular zu kopieren.`,
        `Haus Aquamarin issues your guest card. Büsum charges visitor tax for both arrival and departure days. Under-${tax.minimumAge}s are exempt. Discuss proof of any discount with me directly. Please keep sensitive information out of the contact form.`,
        `Haus Aquamarin verstrekt de gastenkaart. Voor de toeristenbelasting in Büsum tellen de aankomst- en vertrekdag allebei mee. Kinderen onder de ${tax.minimumAge} zijn vrijgesteld. Overleg rechtstreeks met mij over bewijs voor korting. Deel geen gevoelige informatie via het contactformulier.`,
        `Haus Aquamarin udsteder gæstekortet. I Büsum tæller både ankomst- og afrejsedagen med i turistafgiften. Børn under ${tax.minimumAge} år er fritaget. Tal med mig direkte om dokumentation for rabat. Undlad at sende følsomme oplysninger via kontaktformularen.`,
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
    paragraphs: [transferTerms, cancellationTerms],
    links: [termsLink],
  },
]

const dispute: Section = {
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
}

const terms: Section[] = [
  {
    title: t(
      'Dein Vertrag mit Iris',
      'Your agreement with Iris',
      'Je overeenkomst met Iris',
      'Din aftale med Iris',
    ),
    paragraphs: [
      t(
        'Du buchst eine Ferienwohnung im Haus Aquamarin, Große Tiefe 31, 25761 Büsum. Deine Vertragspartnerin ist Iris Borck-Martin. Bei Fragen oder Beschwerden erreichst du mich hier.',
        'You are booking a holiday apartment at Haus Aquamarin, Große Tiefe 31, 25761 Büsum. Your contract is with Iris Borck-Martin. For questions or complaints, contact me using the details below.',
        'Je boekt een vakantieappartement in Haus Aquamarin, Große Tiefe 31, 25761 Büsum. Je sluit de overeenkomst met Iris Borck-Martin. Voor vragen of klachten kun je me op het volgende adres bereiken.',
        'Du booker en feriebolig i Haus Aquamarin, Große Tiefe 31, 25761 Büsum. Du indgår aftalen med Iris Borck-Martin. Har du spørgsmål eller klager, kan du kontakte mig her.',
      ),
    ],
    showContact: true,
  },
  {
    title: t(
      'So kommt die Buchung zustande',
      'How a booking becomes binding',
      'Wanneer je boeking bindend is',
      'Sådan bliver bookingen bindende',
    ),
    paragraphs: [
      t(
        'Eine Suche oder Anfrage reserviert keine Wohnung. Eine Simulation in der Vorschau löst weder Buchung noch Zahlung aus. Für Buchungen über andere Portale gelten die dort vereinbarten Bedingungen.',
        'A search or enquiry does not reserve an apartment. A simulation in the preview creates no booking or payment. If you book on another platform, the terms agreed there apply.',
        'Met een zoekopdracht of aanvraag reserveer je geen appartement. Een simulatie in het voorbeeld leidt niet tot een boeking of betaling. Boek je via een ander platform, dan gelden de daar afgesproken voorwaarden.',
        'En søgning eller forespørgsel reserverer ikke en bolig. En simulering i forhåndsvisningen medfører hverken booking eller betaling. Bookinger på andre portaler er omfattet af de vilkår, du aftaler der.',
      ),
      t(
        'Bei der Onlinebuchung wählst du Reisezeit, Gäste, Extras und Wohnung. Prüfe vor dem Absenden deine Angaben und den Preis. Kontaktdaten kannst du im Formular korrigieren. Für andere Änderungen gehst du zurück zur Suche und wählst die Wohnung erneut.',
        'When booking online, choose dates, guests, extras and an apartment. Review the details and price before submitting. Edit your contact details in the form. To change anything else, return to the search and select the apartment again.',
        'Bij het online boeken kies je reisdata, gasten, extra’s en een appartement. Controleer je gegevens en de prijs voordat je de boeking verstuurt. Je contactgegevens kun je in het formulier aanpassen. Ga voor andere wijzigingen terug naar de zoekpagina en kies het appartement opnieuw.',
        'Når du booker online, vælger du datoer, gæster, tilvalg og bolig. Kontrollér oplysninger og pris, før du sender. Ret kontaktoplysninger i formularen. Vil du ændre andet, går du tilbage til søgningen og vælger boligen igen.',
      ),
      t(
        'Mit „Zahlungspflichtig buchen“ gibst du ein verbindliches Angebot ab. Der Vertrag kommt zustande, wenn dir meine Buchungsbestätigung zugeht. Eine reine Eingangs- oder Prüfmeldung ist keine Annahme. Bleibt der Status offen, melde dich mit der angezeigten Vorgangsnummer, bevor du erneut buchst.',
        'Selecting “Book with obligation to pay” submits a binding offer. The contract takes effect when you receive my booking confirmation. An acknowledgement or a message saying your booking is under review does not constitute acceptance. If the status is unclear, contact me with the reference shown before trying again.',
        'Met “Boeken met betalingsverplichting” doe je een bindend aanbod. De overeenkomst komt tot stand zodra je mijn boekingsbevestiging ontvangt. Een ontvangstbericht of melding dat de boeking wordt gecontroleerd is geen aanvaarding. Is de status onduidelijk, neem dan eerst contact op met het getoonde kenmerk voordat je opnieuw boekt.',
        'Når du vælger “Book med betalingsforpligtelse”, afgiver du et bindende tilbud. Aftalen træder i kraft, når du modtager min bookingbekræftelse. En kvittering for modtagelse eller besked om, at bookingen undersøges, er ikke en accept. Er du i tvivl, så kontakt mig med det viste referencenummer, før du booker igen.',
      ),
      t(
        'Du kannst den Vertrag auf Deutsch, Englisch, Niederländisch oder Dänisch schließen. Ich speichere die vereinbarten Buchungsdaten und die Fassung der Bedingungen zur Abwicklung. Es gibt kein Kundenkonto zum späteren Abruf des vollständigen Vertragstexts. Du kannst diese Seite im Browser speichern oder ausdrucken. Bewahre auch die Bestätigung auf.',
        'You can enter into the contract in German, English, Dutch or Danish. I keep the agreed booking details and the version of the terms for your stay. There is no customer account for retrieving the full contract later. You can save or print this page in your browser. Please also keep your confirmation.',
        'Je kunt de overeenkomst sluiten in het Duits, Engels, Nederlands of Deens. Ik bewaar de afgesproken boekingsgegevens en de versie van de voorwaarden voor de afhandeling. Er is geen klantaccount waarin je later de volledige overeenkomst kunt opvragen. Je kunt deze pagina via je browser opslaan of afdrukken. Bewaar ook je bevestiging.',
        'Du kan indgå aftalen på tysk, engelsk, nederlandsk eller dansk. Jeg gemmer de aftalte bookingoplysninger og den gældende version af vilkårene for at håndtere dit ophold. Der er ingen kundekonto, hvor du senere kan hente hele aftalen. Gem eller udskriv siden i din browser, og gem også din bekræftelse.',
      ),
    ],
  },
  {
    title: t(
      'Kein gesetzliches Widerrufsrecht',
      'No statutory right of withdrawal',
      'Geen wettelijk herroepingsrecht',
      'Ingen lovbestemt fortrydelsesret',
    ),
    paragraphs: [
      t(
        'Für eine Ferienunterkunft, die du für einen festen Zeitraum buchst, besteht nach § 312g Abs. 2 Nr. 9 BGB kein gesetzliches Widerrufsrecht. Du kannst nach den unten genannten Bedingungen stornieren. Deine sonstigen gesetzlichen Rechte bleiben unberührt.',
        'There is no statutory right of withdrawal for holiday accommodation booked for specific dates under section 312g(2) no. 9 of the German Civil Code (BGB). You can cancel under the terms below. Your other statutory rights are unaffected.',
        'Voor een vakantieverblijf dat je voor een vaste periode boekt, geldt volgens § 312g lid 2 nr. 9 van het Duitse burgerlijk wetboek (BGB) geen wettelijk herroepingsrecht. Annuleren kan volgens de voorwaarden hieronder. Je overige wettelijke rechten blijven gelden.',
        'Ved booking af en feriebolig til en bestemt periode er der ingen lovbestemt fortrydelsesret efter § 312g, stk. 2, nr. 9, i den tyske civillovbog (BGB). Du kan afbestille efter vilkårene nedenfor. Dine øvrige lovbestemte rettigheder gælder fortsat.',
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
        `Bei 1 bis ${shortStayMaxNights} Nächten fällt einmalig der Kurzreisezuschlag von ${shortFee.de} an. Ab ${noFeeFrom} Nächten entfällt er. Hunde, Wäsche und Babyausstattung sind je nach Auswahl im Aufenthaltspreis enthalten.`,
        `For stays of 1 to ${shortStayMaxNights} nights, the short stay fee is ${shortFee.en} per stay. There is no fee for ${noFeeFrom} nights or more. The accommodation subtotal includes charges for dogs, linen and baby equipment as selected.`,
        `Voor 1 tot en met ${shortStayMaxNights} nachten geldt een eenmalige toeslag van ${shortFee.nl}. Vanaf ${noFeeFrom} nachten vervalt dit bedrag. Kosten voor honden, linnengoed en babyspullen zijn op basis van je keuze in het verblijfstotaal opgenomen.`,
        `Ved 1 til ${shortStayMaxNights} nætter er der et engangstillæg på ${shortFee.da}. Fra ${noFeeFrom} nætter bortfalder det. Prisen for opholdet omfatter de valgte tillæg for hunde, linned og babyudstyr.`,
      ),
      t(
        `Ab ${tax.minimumAge} Jahren zählt die Kurabgabe für alle abgabepflichtigen Tage einschließlich An- und Abreise. Sie ist bei Ankunft fällig und spätestens am Folgetag gegen die Gästekarte zu zahlen. Bei offenem Tarif fehlt die Abgabe noch. Bitte kläre den Betrag vor der Buchung mit mir.`,
        `From age ${tax.minimumAge}, all chargeable days count, including arrival and departure. Visitor tax is due on arrival. Pay by the next day to receive your guest card. A pending rate means tax is still to be added. Please check the amount with me before booking.`,
        `Vanaf ${tax.minimumAge} jaar tellen alle belaste kalenderdagen mee, ook de aankomst- en vertrekdag. De toeristenbelasting is bij aankomst verschuldigd. Betaal uiterlijk de volgende dag bij ontvangst van je gastenkaart. Is het tarief nog onbekend, dan komt dit bedrag er later bij. Vraag me voor het boeken naar het bedrag.`,
        `Fra ${tax.minimumAge} år tæller alle afgiftspligtige dage med, også ankomst og afrejse. Turistafgiften forfalder ved ankomst. Betal senest dagen efter, når du får dit gæstekort. Er taksten ukendt, kommer afgiften oveni. Spørg mig om beløbet inden booking.`,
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
    paragraphs: [transferTerms],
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
        `Storniere in Textform, zum Beispiel per E-Mail. Entscheidend ist, wann deine Nachricht bei mir eingeht.`,
        `Cancel in writing, for example by email. What matters is when I receive your message.`,
        `Annuleer schriftelijk, bijvoorbeeld per e-mail. Het moment waarop ik je bericht ontvang telt.`,
        `Afbestil skriftligt, fx via e-mail. Det afgørende er, hvornår jeg modtager beskeden.`,
      ),
      cancellationTerms,
      t(
        'Die Pauschale bezieht sich auf den Aufenthalt einschließlich Kurzreisezuschlag, Hunden und aller gewählten Extras. Die Kurabgabe zählt nicht dazu. Ich rechne ersparte Aufwendungen und Vorteile aus einer anderweitigen Vermietung an. Du kannst ausdrücklich nachweisen, dass mir kein oder ein wesentlich geringerer Schaden entstanden ist. Dann entfällt die Pauschale oder reduziert sich entsprechend.',
        'The flat cancellation charge is based on the stay, including the short stay fee, dogs and all selected extras. Visitor tax is excluded. I deduct any costs saved and benefits from re-letting. You may show that I suffered no loss or a substantially lower loss. The charge will then be waived or reduced accordingly.',
        'De vaste annuleringskosten worden berekend over het verblijf inclusief de toeslag voor kort verblijf, honden en alle gekozen extra’s, exclusief toeristenbelasting. Ik breng bespaarde kosten en voordelen uit nieuwe verhuur in mindering. Je mag aantonen dat ik geen of aanzienlijk minder schade heb geleden. Dan vervallen de annuleringskosten of verlaag ik ze overeenkomstig.',
        'Afbestillingsgebyret beregnes ud fra opholdets pris inklusive korttidstillæg, hunde og alle valgte tilvalg, men uden turistafgift. Jeg fratrækker sparede udgifter og fordele ved genudlejning. Du kan påvise, at jeg ikke har lidt noget tab, eller at tabet er væsentligt mindre. Så bortfalder gebyret eller bliver sat tilsvarende ned.',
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
  dispute,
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
  dispute,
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
  {
    title: t('Google Maps', 'Google Maps', 'Google Maps', 'Google Maps'),
    paragraphs: [
      t(
        'Für die Nutzung von Google Maps und die dort bereitgestellten Inhalte gelten ergänzend die Bedingungen und Datenschutzhinweise von Google.',
        'Google’s terms and privacy policy also apply when you use Google Maps and its content.',
        'Als je Google Maps en de bijbehorende inhoud gebruikt, gelden ook de voorwaarden en het privacybeleid van Google.',
        'Når du bruger Google Maps og det tilhørende indhold, gælder også Googles vilkår og privatlivspolitik.',
      ),
    ],
    links: [
      {
        label: t(
          'Google Maps · Bedingungen',
          'Google Maps terms',
          'Voorwaarden van Google Maps',
          'Vilkår for Google Maps',
        ),
        href: 'https://www.google.com/intl/en/help/terms_maps/',
      },
      {
        label: t(
          'Google · Datenschutz',
          'Google privacy policy',
          'Privacybeleid van Google',
          'Googles privatlivspolitik',
        ),
        href: 'https://policies.google.com/privacy',
      },
    ],
  },
]

const travellerData: Section[] = [
  {
    title: t(
      'Verantwortlich für deine Daten',
      'Data controller',
      'Verwerkingsverantwoordelijke',
      'Dataansvarlig',
    ),
    paragraphs: [
      t(
        'Fragen zum Datenschutz und zu deinen Rechten kannst du direkt an mich richten.',
        'Contact me directly with questions about privacy and your rights.',
        'Voor vragen over privacy en je rechten kun je rechtstreeks contact met me opnemen.',
        'Du kan kontakte mig direkte med spørgsmål om databeskyttelse og dine rettigheder.',
      ),
    ],
    showContact: true,
  },
  {
    title: t(
      'Was dieser Tab speichert',
      'What this tab stores',
      'Wat dit tabblad bewaart',
      'Hvad fanen gemmer',
    ),
    paragraphs: [
      t(
        'Damit du bei einem Seitenwechsel weitermachen kannst, speichert der Browser deine Reisedaten, die Gästezahl nach Altersgruppen, ausgewählte Extras, Wohnung und Angebot im Sitzungsspeicher (sessionStorage). Beim Buchen kommt eine Kennung für die Statusabfrage hinzu. Markierte Ausflugsziele speichert der Reiseplaner als Ortskennungen unter aq:travel, in der GitHub-Vorschau unter aq:share:travel.',
        'Your browser uses sessionStorage to retain dates, guest counts by age group, extras, apartment and offer as you move between pages. Booking adds a reference for checking the status. The trip planner saves the IDs of places you bookmark under aq:travel, or aq:share:travel in the GitHub preview.',
        'Je browser bewaart je reisdata, aantallen gasten per leeftijdsgroep, extra’s, appartement en aanbod tijdens het wisselen van pagina in sessionStorage. Bij het boeken komt daar een code voor de statuscontrole bij. De reisplanner bewaart de codes van je favoriete plekken onder aq:travel, in het GitHub-voorbeeld onder aq:share:travel.',
        'Browseren bruger sessionStorage til at huske rejsedatoer, antal gæster efter aldersgruppe, tilvalg, bolig og tilbud, når du skifter side. Ved booking gemmes også en kode til at tjekke status. Rejseplanen gemmer id’er for dine valgte udflugtsmål under aq:travel og i forhåndsvisningen på GitHub under aq:share:travel.',
      ),
      t(
        'Die Einträge gelten für diese Tabsitzung. Du kannst sie in den Websitedaten löschen. Damit gehen die Auswahl und der lokale Statuszugang verloren. Ein bereits versandter Buchungsauftrag bleibt bestehen. Für die ausdrücklich gewünschten Funktionen gilt § 25 Abs. 2 Nr. 2 TDDDG. Die Reiseplanung dient der Vorbereitung einer Buchung nach Art. 6 Abs. 1 lit. b DSGVO. An der Bereitstellung deiner Merkliste habe ich ein berechtigtes Interesse nach lit. f.',
        'These entries last for the tab session. Clearing site data removes your choices and local access to booking status. It does not cancel a request already submitted. Section 25(2) no. 2 TDDDG covers storage needed for the functions you request. Trip details are processed to prepare a booking under Art. 6(1)(b) GDPR. Providing your saved list is my legitimate interest under point (f).',
        'De gegevens blijven bewaard tijdens deze tabbladsessie. Als je de sitegegevens wist, verdwijnen je keuzes en de lokale toegang tot je boekingsstatus. Een al verzonden boeking blijft bestaan. Voor opslag die nodig is voor de gevraagde functies geldt § 25 lid 2 nr. 2 TDDDG. Je reisgegevens worden verwerkt ter voorbereiding van de boeking volgens art. 6 lid 1 onder b AVG. Het aanbieden van je favorietenlijst is mijn gerechtvaardigd belang onder f.',
        'Oplysningerne gælder for fanens session. Rydder du webstedsdata, mister du dine valg og den lokale adgang til status. En allerede indsendt booking bliver ikke annulleret. For nødvendig lagring til de funktioner, du beder om, gælder § 25, stk. 2, nr. 2, TDDDG. Rejseoplysninger bruges til at forberede en booking efter GDPR art. 6, stk. 1, litra b. Min legitime interesse efter litra f er at stille din huskeliste til rådighed.',
      ),
    ],
  },
  {
    title: t(
      'Anfragen und externe Links',
      'Enquiries and external links',
      'Vragen en externe links',
      'Henvendelser og eksterne links',
    ),
    paragraphs: [
      t(
        'Für deine Anfrage nutze ich deine Nachricht, Name, E-Mail, gegebenenfalls Telefonnummer und die von dir mitgeteilte Reise. Bei einer Buchungsanfrage gilt Art. 6 Abs. 1 lit. b DSGVO, bei sonstigen Anliegen mein berechtigtes Interesse an der Beantwortung nach lit. f. Ohne Rückkanal kann ich dir nicht antworten.',
        'I use your message, name, email, phone number if provided and any trip details you share. Art. 6(1)(b) GDPR applies to booking enquiries. For other questions I have a legitimate interest in replying under point (f). I need a way to contact you to reply.',
        'Ik gebruik je bericht, naam, e-mailadres, eventueel telefoonnummer en de reisgegevens die je doorgeeft. Voor boekingsaanvragen geldt art. 6 lid 1 onder b AVG. Bij andere vragen is mijn gerechtvaardigd belang volgens f om je te antwoorden. Zonder contactgegevens kan ik je niet bereiken.',
        'Jeg bruger din besked, dit navn, din e-mail, eventuelt telefonnummer og de rejseoplysninger, du deler. Ved spørgsmål om booking gælder GDPR art. 6, stk. 1, litra b. Ved andre spørgsmål er min legitime interesse efter litra f at besvare din henvendelse. Jeg har brug for en kontaktmulighed for at svare.',
      ),
      t(
        'Telefon, E-Mail und WhatsApp öffnen echte Kontaktwege, auch in der Vorschau. Wenn du einen Link zu WhatsApp, Google Maps oder einem Ausflugsziel öffnest, erhält der jeweilige Anbieter Verbindungsdaten wie deine IP-Adresse. Es gelten seine Datenschutzhinweise. Du kannst mich auch ohne diese Dienste anrufen.',
        'Phone, email and WhatsApp links open genuine contact channels, even in the preview. Following a link to WhatsApp, Google Maps or an attraction shares connection data such as your IP address with that provider. Its privacy notice applies. You can also call me without using these services.',
        'Telefoon, e-mail en WhatsApp openen echte contactkanalen, ook in het voorbeeld. Als je een link naar WhatsApp, Google Maps of een uitje opent, krijgt die aanbieder verbindingsgegevens zoals je IP-adres. Het privacybeleid van die aanbieder geldt. Je kunt me ook bellen zonder die diensten te gebruiken.',
        'Telefon, e-mail og WhatsApp åbner rigtige kontaktkanaler, også i forhåndsvisningen. Åbner du et link til WhatsApp, Google Maps eller et udflugtsmål, får udbyderen forbindelsesdata som din IP-adresse. Udbyderens privatlivspolitik gælder. Du kan også ringe til mig uden at bruge de tjenester.',
      ),
      t(
        'Nicht mehr benötigte Anfragen lösche ich nach der Bearbeitung, soweit ich sie nicht für Ansprüche oder aufgrund gesetzlicher Pflichten aufbewahren muss.',
        'I delete enquiries once handled and no longer needed, unless required for legal claims or statutory retention.',
        'Ik verwijder afgehandelde vragen zodra ik ze niet meer nodig heb, tenzij ik ze moet bewaren voor vorderingen of vanwege wettelijke verplichtingen.',
        'Jeg sletter besvarede henvendelser, når de ikke længere er nødvendige, medmindre de skal gemmes af hensyn til retskrav eller lovpligtige frister.',
      ),
    ],
  },
]
const privacyRights: Section[] = [
  {
    title: t(
      'Widerspruch und Widerruf',
      'Objection and withdrawal of consent',
      'Bezwaar en toestemming intrekken',
      'Indsigelse og tilbagetrækning af samtykke',
    ),
    paragraphs: [
      t(
        'Du kannst einer Verarbeitung, die auf berechtigten Interessen beruht, jederzeit aus Gründen deiner besonderen Situation widersprechen. Dann verarbeite ich diese Daten nur weiter, wenn ich zwingende schutzwürdige Gründe nachweisen kann, die deine Interessen, Rechte und Freiheiten überwiegen, oder wenn ich sie für Rechtsansprüche brauche. Eine Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen. Die bisherige Verarbeitung bleibt davon unberührt.',
        'You can object at any time to processing based on legitimate interests for reasons relating to your particular situation. I will stop unless I can demonstrate compelling legitimate grounds overriding your interests, rights and freedoms or need the data for legal claims. You can withdraw consent at any time. This does not affect the lawfulness of processing before withdrawal.',
        'Je kunt vanwege je specifieke situatie altijd bezwaar maken tegen verwerking op grond van gerechtvaardigde belangen. Ik stop dan, tenzij ik dwingende gerechtvaardigde redenen kan aantonen die zwaarder wegen dan je belangen, rechten en vrijheden of de gegevens nodig heb voor rechtsvorderingen. Je mag toestemming altijd intrekken. Dat laat de rechtmatigheid van eerdere verwerking onverlet.',
        'Du kan til enhver tid gøre indsigelse mod behandling baseret på legitime interesser af grunde, der vedrører din særlige situation. Jeg stopper da behandlingen, medmindre jeg kan påvise vægtige legitime grunde, som går forud for dine interesser, rettigheder og friheder, eller har brug for oplysningerne til retskrav. Du kan altid trække dit samtykke tilbage. Det ændrer ikke lovligheden af tidligere behandling.',
      ),
    ],
  },
  {
    title: t('Auskunft und Beschwerde', 'Access and complaints', 'Inzage en klachten', 'Indsigt og klager'),
    paragraphs: [
      t(
        'Nach Maßgabe der DSGVO kannst du Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit verlangen. Nutze dafür die Kontaktdaten oben. Du kannst dich bei einer Datenschutzaufsicht beschweren, etwa am Wohnort, am Arbeitsplatz, am Ort des mutmaßlichen Verstoßes oder beim Unabhängigen Landeszentrum für Datenschutz Schleswig-Holstein.',
        'Under the GDPR you may request access, rectification, erasure, restriction of processing and data portability. Contact me using the details above. You can lodge a complaint with a data protection authority, for instance where you live or work, where the alleged infringement occurred or with the authority in Schleswig-Holstein.',
        'Volgens de AVG kun je vragen om inzage, correctie, verwijdering, beperking van de verwerking en overdraagbaarheid van gegevens. Gebruik daarvoor de contactgegevens hierboven. Je mag een klacht indienen bij een toezichthouder, bijvoorbeeld waar je woont of werkt, waar de vermoedelijke overtreding heeft plaatsgevonden of bij de toezichthouder van Sleeswijk-Holstein.',
        'Efter GDPR kan du bede om indsigt, berigtigelse, sletning, begrænsning af behandling og dataportabilitet. Brug kontaktoplysningerne ovenfor. Du kan klage til et datatilsyn, fx hvor du bor eller arbejder, hvor den mulige overtrædelse fandt sted, eller hos tilsynet i Slesvig-Holsten.',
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

const privacy: Section[] = [
  ...travellerData,
  {
    title: t(
      'Seitenaufruf und sichere Suche',
      'Serving the site and searching safely',
      'Websitebezoek en veilig zoeken',
      'Sikker brug af siden og søgning',
    ),
    paragraphs: [
      t(
        'Der Webserver verarbeitet IP-Adresse, Zeitpunkt, angeforderte Seite und Browserangaben, um die Seite auszuliefern und Angriffe abzuwehren. Das ist mein berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO. Für die Begrenzung von Anfragen verwendet die Anwendung kurzlebige Prüfsummen im Arbeitsspeicher. Abgelaufene Zähler werden beim nächsten Zugriff bereinigt. Sicherheitsprotokolle werden nur so lange benötigt, wie es zum Erkennen und Aufklären von Störungen erforderlich ist.',
        'The web server processes your IP address, time of access, page requested and browser details. Delivering the site and preventing abuse are my legitimate interests under Art. 6(1)(f) GDPR. The application uses short-lived hashes in memory to limit requests and clears expired counters on the next access. Security logs are needed only as long as it takes to detect and investigate problems.',
        'De webserver verwerkt je IP-adres, tijdstip, opgevraagde pagina en browsergegevens. De website aanbieden en misbruik voorkomen zijn mijn gerechtvaardigde belangen volgens art. 6 lid 1 onder f AVG. Om verzoeken te beperken gebruikt de toepassing tijdelijke hashes in het werkgeheugen. Verlopen tellers worden bij het volgende verzoek gewist. Beveiligingslogboeken zijn alleen nodig zolang het opsporen en onderzoeken van storingen dat vereist.',
        'Webserveren behandler din IP-adresse, tidspunkt, den ønskede side og browseroplysninger. Mine legitime interesser efter GDPR art. 6, stk. 1, litra f, er at levere siden og forhindre misbrug. Tjenesten bruger kortvarige hashværdier i hukommelsen til at begrænse forespørgsler og fjerner udløbne tællere ved næste adgang. Sikkerhedslogfiler er kun nødvendige, så længe det tager at opdage og undersøge fejl.',
      ),
      t(
        'Für aktuelle Preis- und Verfügbarkeitsabfragen verarbeitet der Hausdienst bei IONOS mit Smoobu den Zeitraum und die Zahl der regulären Plätze oder Wohnung und Kalendermonat. Für den Preis genügen Anzahlen, auch bei Ermäßigungen und Befreiungen. Bitte sende keine Gesundheitsdaten. Bei aktivem Kontaktformular unterstützt der Hausdienst die Zustellung an mich.',
        'For live rates and availability, the property service hosted at IONOS checks dates and the regular guest count, or the apartment and calendar month, with Smoobu. Counts are enough to calculate prices, including reductions and exemptions. Please do not send health information. When the contact form is active, the property service helps deliver your message to me.',
        'Voor actuele prijzen en beschikbaarheid controleert de dienst van het huis bij IONOS via Smoobu de reisdata en het aantal reguliere plaatsen, of het appartement en de kalendermaand. Voor de prijsberekening volstaan aantallen, ook bij kortingen en vrijstellingen. Stuur geen medische gegevens. Als het contactformulier actief is, helpt de dienst je bericht aan mij te bezorgen.',
        'Husets tjeneste hos IONOS tjekker aktuelle priser og ledighed hos Smoobu ud fra datoer og antal almindelige pladser eller ud fra bolig og kalendermåned. Antal er nok til at beregne prisen, også ved rabat og fritagelse. Send ikke helbredsoplysninger. Når kontaktformularen er aktiv, hjælper tjenesten med at sende din besked til mig.',
      ),
    ],
  },
  {
    title: t(
      'Direktbuchung und Bezahlung',
      'Direct bookings and payment',
      'Rechtstreeks boeken en betalen',
      'Direkte booking og betaling',
    ),
    paragraphs: [
      t(
        'Für eine verbindliche Onlinebuchung brauche ich Name, Anschrift, E-Mail, Telefon, voraussichtliche Ankunftszeit, Sprache und Reiseauswahl. So ordne ich die Buchung zu, stimme die Ankunft ab und schicke dir die Bestätigung. Ohne die Pflichtangaben ist online kein Abschluss möglich. Du kannst mich vorher kontaktieren. Grundlage ist Art. 6 Abs. 1 lit. b DSGVO.',
        'To book online I need your name, address, email, phone number, expected arrival time, language and trip details. I use these to identify the booking, arrange your arrival and send your confirmation. Without the required details you cannot complete the online booking. You can contact me first. The legal basis is Art. 6(1)(b) GDPR.',
        'Om online te boeken heb ik je naam, adres, e-mailadres, telefoonnummer, verwachte aankomsttijd, taal en reisgegevens nodig. Daarmee koppel ik de boeking aan jou, stem ik de aankomst af en stuur ik de bevestiging. Zonder de verplichte gegevens kun je de online boeking niet afronden. Je kunt eerst contact opnemen. De grondslag is art. 6 lid 1 onder b AVG.',
        'For at booke online skal jeg bruge navn, adresse, e-mail, telefonnummer, forventet ankomsttid, sprog og rejsevalg. Så kan jeg identificere bookingen, aftale ankomst og sende din bekræftelse. Uden de obligatoriske oplysninger kan du ikke gennemføre onlinebookingen. Du kan kontakte mig først. Grundlaget er GDPR art. 6, stk. 1, litra b.',
      ),
      t(
        'Bei aktivierter Direktbuchung erhält die Smoobu GmbH die benötigten Gast-, Aufenthalts- und Preisdaten über eine gesicherte Serverschnittstelle. Der Server signiert die Anfragen mit HMAC und gleicht die Reservierung mit Smoobu ab. So kann ich Doppelbuchungen vermeiden, Belegungen mit angeschlossenen Portalen abgleichen und dir über Smoobu schreiben.',
        'When direct booking is enabled, Smoobu GmbH receives the necessary guest, stay and price details through a secure server connection. The server signs requests using HMAC and checks the reservation against Smoobu. This helps me prevent duplicate bookings, synchronise availability with connected platforms and send you messages through Smoobu.',
        'Als rechtstreeks boeken is ingeschakeld, ontvangt Smoobu GmbH de nodige gast-, verblijfs- en prijsgegevens via een beveiligde serververbinding. De server ondertekent verzoeken met HMAC en controleert de reservering bij Smoobu. Zo kan ik dubbele boekingen voorkomen, de bezetting met gekoppelde platforms afstemmen en je via Smoobu berichten sturen.',
        'Når direkte booking er aktiveret, modtager Smoobu GmbH de nødvendige gæste-, opholds- og prisoplysninger via en sikker serverforbindelse. Serveren signerer forespørgsler med HMAC og kontrollerer reservationen hos Smoobu. Det hjælper mig med at undgå dobbeltbookinger, afstemme ledighed med tilknyttede portaler og skrive til dig via Smoobu.',
      ),
      t(
        'Für den Abgleich bleiben Buchungsnummern, Reise, Preis, Regelversion, Prüfsumme der Empfängeradresse, Zeitpunkte und Bearbeitungsstände einschließlich Versand, Zahlung, Storno und Erstattung gespeichert. Du zahlst per Überweisung. Für die Zuordnung nutze ich die Angaben auf dem Kontoauszug, etwa Name, Betrag und Verwendungszweck. Diese Website nimmt keine Kartendaten entgegen.',
        'For reconciliation I keep booking references, trip, price, version of the terms, a hash of the recipient’s address, timestamps and the status of messages, payments, cancellations and refunds. You pay by bank transfer. I match the payment using the name, amount and reference on the bank statement. This site does not collect card details.',
        'Voor controle bewaar ik boekingsnummers, reis, prijs, versie van de voorwaarden, een hash van het adres van de ontvanger, tijdstippen en de status van verzending, betaling, annulering en terugbetaling. Je betaalt per bankoverschrijving. Ik koppel betalingen aan de hand van naam, bedrag en kenmerk op het rekeningafschrift. Deze website verzamelt geen kaartgegevens.',
        'Til afstemning gemmer jeg bookingnumre, rejse, pris, version af vilkårene, en hashværdi af modtagerens adresse, tidspunkter og status for afsendelse, betaling, afbestilling og tilbagebetaling. Du betaler via bankoverførsel. Jeg afstemmer betalingen ud fra navn, beløb og reference på kontoudtoget. Hjemmesiden indsamler ikke kortoplysninger.',
      ),
    ],
    links: [
      {
        label: t(
          'Datenverarbeitung bei Smoobu',
          'How Smoobu processes data',
          'Gegevensverwerking door Smoobu',
          'Smoobus databehandling',
        ),
        href: 'https://www.smoobu.com/de/agb/avv/',
      },
    ],
  },
  {
    title: t(
      'Aufbewahrung und Empfänger',
      'Retention and recipients',
      'Bewaartermijnen en ontvangers',
      'Opbevaring og modtagere',
    ),
    paragraphs: [
      t(
        'Nicht abgegebene Angebote bereinigt das Buchungssystem beim nächsten Angebotsabruf ab 24 Stunden nach Ablauf. Gebuchte Vorgänge brauche ich für den Aufenthalt und die Abrechnung. Soweit Ansprüche zu klären sind, bewahre ich die dafür nötigen Nachweise bis zur Klärung oder Verjährung auf. Grundlage ist mein berechtigtes Interesse an der Durchsetzung und Abwehr von Ansprüchen nach Art. 6 Abs. 1 lit. f DSGVO.',
        'The booking system removes unsubmitted offers on the next offer request at least 24 hours after expiry. I need bookings to manage the stay and settle accounts. Where claims arise, I retain the necessary records until the matter is resolved or the limitation period ends. My legitimate interest under Art. 6(1)(f) GDPR is to pursue or defend claims.',
        'Het boekingssysteem wist niet-ingediende aanbiedingen bij de eerstvolgende aanvraag vanaf 24 uur na afloop. Ik gebruik boekingen voor het verblijf en de afrekening. Bij geschillen bewaar ik de nodige bewijsstukken tot de zaak is opgelost of de vordering verjaart. Mijn gerechtvaardigd belang volgens art. 6 lid 1 onder f AVG is het instellen van of verweer tegen vorderingen.',
        'Bookingtjenesten sletter tilbud, der ikke er sendt ind, ved næste tilbudsforespørgsel mindst 24 timer efter udløb. Jeg har brug for bookinger til ophold og afregning. Ved tvister gemmer jeg nødvendig dokumentation, indtil sagen er afklaret eller kravet forældet. Min legitime interesse efter GDPR art. 6, stk. 1, litra f, er at gøre retskrav gældende eller forsvare mig mod dem.',
      ),
      t(
        'Bei gesetzlichen Melde-, Abgaben- und Steuerpflichten erhalten die zuständigen Stellen die vorgeschriebenen Daten (Art. 6 Abs. 1 lit. c DSGVO). Das betrifft etwa die Gemeinde Büsum bei der Kurabgabe. Steuerlich relevante Geschäftsbriefe sind in der Regel sechs Jahre und Buchungsbelege acht Jahre ab Jahresende aufzubewahren (§ 147 AO). Längere gesetzliche Fristen bleiben möglich. Je nach Aufgabe unterstützen Hosting-, E-Mail- und Buchungsdienste, Banken und die Steuerberatung.',
        'When reporting, visitor tax or tax laws require it, competent authorities receive the prescribed data, for example Büsum municipality for visitor tax (Art. 6(1)(c) GDPR). Tax-relevant business correspondence is generally kept for six years and accounting documents for eight years from year-end under section 147 of the German Fiscal Code. Longer statutory periods may apply. Hosting, email and booking providers, banks and tax advisers assist as needed.',
        'Voor wettelijke meldingen, heffingen en belastingen krijgen bevoegde instanties de voorgeschreven gegevens, zoals de gemeente Büsum voor toeristenbelasting (art. 6 lid 1 onder c AVG). Fiscaal relevante zakelijke correspondentie wordt doorgaans zes jaar en boekhoudkundige bewijsstukken acht jaar vanaf het einde van het jaar bewaard (§ 147 AO). Er kunnen langere wettelijke termijnen gelden. Waar nodig helpen hosting-, e-mail- en boekingsdiensten, banken en belastingadviseurs.',
        'Ved lovpligtig registrering, afgifter og skat får de relevante myndigheder de påkrævede data, fx Büsum Kommune ved turistafgift (GDPR art. 6, stk. 1, litra c). Skatterelevant forretningskorrespondance gemmes normalt i seks år og regnskabsbilag i otte år fra årets udgang (§ 147 AO). Længere lovpligtige frister kan gælde. Udbydere af hosting, e-mail og booking samt banker og skatterådgivere bistår efter behov.',
      ),
    ],
  },
  {
    title: t(
      'Freiwillige Statistik',
      'Optional statistics',
      'Vrijwillige statistieken',
      'Frivillig statistik',
    ),
    paragraphs: [
      t(
        'Wenn du unten auf der Seite zustimmst, speichert der Tab eine zufällige Sitzungskennung (aq:metrics). Wir zählen Suchen, Treffer, Wohnungsauswahl und begonnene Buchungen. Auf dem Server stehen nur der Tag, Zähler und eine Prüfsumme der Kennung. Bei bestätigten Direktbuchungen kommt für den Abgleich eine Prüfsumme der Buchungsnummer hinzu. Reise- und Kontaktdaten gehören nicht zur Statistik.',
        'If you opt in at the bottom of the page, the tab stores a random session ID (aq:metrics). We count searches, results, apartment selections and booking starts. The server stores only the day, counts and a hash of the ID. For confirmed direct bookings we add a hash of the booking reference to match the result. Statistics exclude trip and contact details.',
        'Als je onderaan de pagina toestemming geeft, bewaart het tabblad een willekeurige sessiecode (aq:metrics). We tellen zoekopdrachten, resultaten, gekozen appartementen en gestarte boekingen. De server bewaart alleen de dag, tellers en een hash van de code. Bij bevestigde rechtstreekse boekingen voegen we een hash van het boekingsnummer toe voor de vergelijking. Reis- en contactgegevens komen niet in de statistieken.',
        'Hvis du giver samtykke nederst på siden, gemmer fanen et tilfældigt sessions-id (aq:metrics). Vi tæller søgninger, resultater, valgte boliger og påbegyndte bookinger. Serveren gemmer kun dag, tællere og en hashværdi af id’et. Ved bekræftede direkte bookinger tilføjer vi en hashværdi af bookingnummeret til afstemning. Statistikken omfatter ikke rejse- eller kontaktoplysninger.',
      ),
      t(
        'Du kannst jederzeit unten auf der Seite das Häkchen entfernen. Das beendet die Erfassung für die Zukunft. Die Buchung funktioniert auch ohne Statistik. Nach 30 Kalendertagen werden die Einträge beim nächsten Zugriff auf die Statistik gelöscht. Grundlage sind Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG.',
        'Clear the checkbox at the bottom of the page at any time to stop future tracking. Booking works without statistics. Entries are deleted the next time statistics are accessed after 30 calendar days. The legal bases are Art. 6(1)(a) GDPR and section 25(1) TDDDG.',
        'Je kunt het vinkje onderaan de pagina altijd weghalen. Dan stopt het verzamelen voor de toekomst. Boeken kan ook zonder statistieken. Na 30 kalenderdagen worden de gegevens gewist bij het volgende gebruik van de statistieken. Grondslagen zijn art. 6 lid 1 onder a AVG en § 25 lid 1 TDDDG.',
        'Du kan når som helst fjerne fluebenet nederst på siden. Så stopper registreringen fremover. Du kan booke uden statistik. Oplysningerne slettes ved næste brug af statistikken efter 30 kalenderdage. Grundlaget er GDPR art. 6, stk. 1, litra a, og § 25, stk. 1, TDDDG.',
      ),
    ],
  },
  {
    title: t(
      'Bewertungen auf Google Maps',
      'Reviews on Google Maps',
      'Recensies op Google Maps',
      'Anmeldelser på Google Maps',
    ),
    paragraphs: [
      t(
        'Falls die Ladefunktion angeboten wird, willigst du mit dem Klick auf „Gästestimmen laden“ in den einmaligen Abruf ein. Der Server fragt über Google Places mit der Ortskennung des Hauses und der Seitensprache bis zu fünf Bewertungen ab. Beim Laden der Profilbilder von googleusercontent.com erhält Google direkt deine IP-Adresse und Browserdaten. Ohne den Klick bleibt es beim Link. Du kannst die Seite neu laden und auf weitere Abrufe verzichten.',
        'If the feature is available, clicking “Load guest reviews” consents to a single request. Our server asks Google Places for up to five reviews using the property ID and page language. Loading profile pictures from googleusercontent.com sends your IP address and browser data directly to Google. Without your click we only show a link. You can reload the page and decline further requests.',
        'Als de functie beschikbaar is, geef je met “Recensies laden” toestemming voor een eenmalig verzoek. De server vraagt met de locatiecode van het huis en de paginataal maximaal vijf recensies op via Google Places. Bij het laden van profielfoto’s van googleusercontent.com ontvangt Google rechtstreeks je IP-adres en browsergegevens. Zonder klik zie je alleen een link. Je kunt de pagina vernieuwen en afzien van verdere verzoeken.',
        'Hvis funktionen er tilgængelig, giver du med “Hent anmeldelser” samtykke til én hentning. Serveren henter op til fem anmeldelser via Google Places med husets sted-id og sidens sprog. Når profilbilleder hentes fra googleusercontent.com, får Google din IP-adresse og browseroplysninger direkte. Uden dit klik vises kun et link. Du kan genindlæse siden og undlade at hente flere anmeldelser.',
      ),
      t(
        'Für diesen Abruf gilt Art. 6 Abs. 1 lit. a DSGVO, für einwilligungspflichtige Gerätezugriffe § 25 Abs. 1 TDDDG. Google Maps ist die öffentliche Quelle für Profilnamen, Bilder, Texte, Sterne, Datum und Links. Diese Inhalte zeigen wir zur Information über das Haus für die Dauer des Seitenaufrufs an, ohne eigenes Bewertungsarchiv (Art. 6 Abs. 1 lit. f DSGVO). Ich prüfe nicht, ob die Bewertenden tatsächlich im Haus übernachtet haben.',
        'Art. 6(1)(a) GDPR applies to this request, and section 25(1) TDDDG applies where device access requires consent. Public profiles, photos, review text, ratings, dates and links come from Google Maps. We display them to inform visitors about the property for this page view, without keeping our own review archive (Art. 6(1)(f) GDPR). I do not verify whether reviewers stayed here.',
        'Voor dit verzoek geldt art. 6 lid 1 onder a AVG en waar toestemming voor apparaattoegang nodig is § 25 lid 1 TDDDG. Openbare profielnamen, foto’s, teksten, sterren, data en links komen van Google Maps. We tonen ze tijdens het bezoek aan deze pagina om je over het huis te informeren, zonder eigen recensiearchief (art. 6 lid 1 onder f AVG). Ik controleer niet of de schrijvers hier hebben overnacht.',
        'GDPR art. 6, stk. 1, litra a, gælder for hentningen, og § 25, stk. 1, TDDDG gælder ved adgang til enheden, som kræver samtykke. Offentlige profilnavne, fotos, tekster, stjerner, datoer og links kommer fra Google Maps. De vises under besøget på siden for at informere om huset og arkiveres ikke hos os (GDPR art. 6, stk. 1, litra f). Jeg kontrollerer ikke, om anmelderne har overnattet her.',
      ),
      t(
        'Google Ireland Limited kann Daten in die USA übermitteln. Google verweist auf den EU-US-Datenschutzrahmen für zertifizierte Empfänger und gegebenenfalls EU-Standardvertragsklauseln. Angaben zu Speicherdauer und Garantien findest du bei Google. Eine Kopie der maßgeblichen Garantien kannst du auch bei mir anfragen.',
        'Google Ireland Limited may transfer data to the US. Google cites the EU-US Data Privacy Framework for certified recipients and EU standard contractual clauses where applicable. Google explains retention and safeguards below. You may also ask me for a copy of the relevant safeguards.',
        'Google Ireland Limited kan gegevens naar de VS doorgeven. Google verwijst voor gecertificeerde ontvangers naar het EU-VS-kader voor gegevensbescherming en waar nodig naar de EU-modelcontractbepalingen. Google licht de bewaartermijnen en garanties hieronder toe. Je kunt ook bij mij een kopie van de relevante garanties opvragen.',
        'Google Ireland Limited kan overføre oplysninger til USA. Google henviser til databeskyttelsesrammen mellem EU og USA for certificerede modtagere og i relevante tilfælde til EU’s standardkontraktbestemmelser. Google forklarer opbevaring og garantier nedenfor. Du kan også bede mig om en kopi af de relevante garantier.',
      ),
    ],
    links: [
      {
        label: t(
          'Datenschutz bei Google',
          'Google privacy policy',
          'Privacybeleid van Google',
          'Googles privatlivspolitik',
        ),
        href: 'https://policies.google.com/privacy',
      },
      {
        label: t(
          'Datenübermittlungen bei Google',
          'Google data transfers',
          'Doorgifte door Google',
          'Googles dataoverførsler',
        ),
        href: 'https://policies.google.com/privacy/frameworks',
      },
      {
        label: t(
          'Nutzungsbedingungen für Google Maps',
          'Google Maps terms',
          'Voorwaarden van Google Maps',
          'Vilkår for Google Maps',
        ),
        href: 'https://www.google.com/intl/en/help/terms_maps/',
      },
    ],
  },
  ...(import.meta.env?.PUBLIC_STAGING !== 'false'
    ? [
        {
          title: t('Testbetrieb', 'Test environment', 'Testomgeving', 'Testmiljø'),
          paragraphs: [
            t(
              'In der gekennzeichneten Testvorschau versendet das Formular keine E-Mails. Die lokale Simulation speichert Reiseauswahl, Preise und Vorgangsnummern zur Fehlerprüfung in einer Testdatenbank, ohne Namen oder Kontaktdaten. Nutze nur Testdaten. Die Simulation führt zu keiner Reservierung oder Zahlung. Eine Live-Suche kann dennoch echte Verfügbarkeiten abrufen.',
              'In the labelled test preview the form sends no emails. The local simulation stores trip details, prices and references in a test database for troubleshooting, without names or contact details. Use test data only. It creates no reservation or payment. A live search can still retrieve actual availability.',
              'In de als test gemarkeerde versie verstuurt het formulier geen e-mails. De lokale simulatie bewaart reisgegevens, prijzen en referenties in een testdatabase voor foutopsporing, zonder namen of contactgegevens. Gebruik alleen testgegevens. De simulatie leidt niet tot een reservering of betaling. Een live zoekopdracht kan wel actuele beschikbaarheid ophalen.',
              'I den markerede testversion sender formularen ingen e-mails. Den lokale simulering gemmer rejsevalg, priser og referencer i en testdatabase til fejlfinding uden navne og kontaktoplysninger. Brug kun testdata. Simuleringen medfører ingen reservation eller betaling. En livesøgning kan stadig hente aktuelle oplysninger om ledighed.',
            ),
          ],
        },
      ]
    : []),
  ...privacyRights,
]
const previewPrivacy: Section[] = [
  travellerData[0],
  {
    title: t(
      'Vorschau auf GitHub Pages',
      'Preview on GitHub Pages',
      'Voorbeeld op GitHub Pages',
      'Forhåndsvisning på GitHub Pages',
    ),
    paragraphs: [
      t(
        'GitHub stellt die Vorschau bereit und protokolliert dazu deine IP-Adresse aus Sicherheitsgründen. Mein berechtigtes Interesse ist der sichere Betrieb der Vorschau (Art. 6 Abs. 1 lit. f DSGVO). GitHub kann Daten auch in den USA verarbeiten. GitHub beschreibt Speicherfristen, den EU-US-Datenschutzrahmen und Standardvertragsklauseln in seinen Datenschutzhinweisen. Weitere Informationen zu den Garantien erhältst du auch bei mir.',
        'GitHub hosts the preview and logs your IP address for security. My legitimate interest is to operate this preview securely (Art. 6(1)(f) GDPR). GitHub may also process data in the US. Its privacy statement explains retention, the EU-US Data Privacy Framework and standard contractual clauses. You can also ask me for details of the safeguards.',
        'GitHub host het voorbeeld en registreert je IP-adres voor de beveiliging. Mijn gerechtvaardigd belang is een veilige werking van het voorbeeld (art. 6 lid 1 onder f AVG). GitHub kan ook gegevens verwerken in de VS. De privacyverklaring van GitHub licht bewaartermijnen, het EU-VS-kader voor gegevensbescherming en modelcontractbepalingen toe. Je kunt ook bij mij informatie over de garanties opvragen.',
        'GitHub hoster forhåndsvisningen og logger din IP-adresse af sikkerhedshensyn. Min legitime interesse er sikker drift af forhåndsvisningen (GDPR art. 6, stk. 1, litra f). GitHub kan også behandle data i USA. GitHubs privatlivspolitik beskriver opbevaring, databeskyttelsesrammen mellem EU og USA og standardkontraktbestemmelser. Du kan også bede mig om oplysninger om garantierne.',
      ),
      t(
        'Diese Vorschau nimmt keine Buchungen oder Zahlungen an, versendet keine Formulare und führt keine eigene Nutzungsstatistik. Für eine verbindliche Buchung auf der bisherigen Hausseite gelten die dort vor der Buchung angezeigten Bedingungen. Ob du über einen Kontaktlink persönliche Angaben sendest, entscheidest du selbst.',
        'This preview accepts no bookings or payments, sends no forms and collects no usage statistics of its own. If you book on the existing property website, the terms displayed there before booking apply. You decide whether to share information using a contact link.',
        'Dit voorbeeld accepteert geen boekingen of betalingen, verstuurt geen formulieren en houdt geen eigen gebruiksstatistieken bij. Boek je via de bestaande website van het huis, dan gelden de voorwaarden die je daar vooraf ziet. Je bepaalt zelf of je gegevens verstuurt via een contactlink.',
        'Forhåndsvisningen modtager ikke bookinger eller betalinger, sender ikke formularer og fører ikke egen statistik over brug. Ved booking på husets nuværende hjemmeside gælder de vilkår, du ser der før booking. Du vælger selv, om du sender oplysninger via et kontaktlink.',
      ),
      t(
        'Damit du deine Daten nur einmal eingibst, speichert dieser Tab Reisedaten, Gäste nach Altersgruppen, Hunde, Extras, Ermäßigungen und die gewählte Wohnung im Sitzungsspeicher (aq:share:trip und aq:share:selection). Der E-Mail-Entwurf übernimmt die Reise ohne Angaben zu Ermäßigungen oder Befreiungen. Beim Schließen des Tabs endet die Sitzung. Die Speicherung dient deiner Anfrage (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 lit. b DSGVO).',
        'This tab remembers dates, age groups, dogs, extras, reductions and your apartment in session storage (aq:share:trip and aq:share:selection) to avoid re-entry. Email drafts omit reductions and exemptions. The session ends when the tab closes. Storage supports your enquiry (section 25(2) no. 2 TDDDG, Art. 6(1)(b) GDPR).',
        'Dit tabblad onthoudt reisdata, leeftijdsgroepen, honden, extra’s, kortingen en appartement in de sessieopslag (aq:share:trip en aq:share:selection). Kortingen en vrijstellingen staan niet in het e-mailconcept. De sessie eindigt bij het sluiten van het tabblad. Opslag is nodig voor je aanvraag (§ 25 lid 2 nr. 2 TDDDG, art. 6 lid 1 onder b AVG).',
        'Fanen husker datoer, aldersgrupper, hunde, tilvalg, rabatter og bolig i sessionslageret (aq:share:trip og aq:share:selection). Rabatter og fritagelser udelades i mailudkastet. Sessionen slutter, når fanen lukkes. Lagring er nødvendig for din forespørgsel (§ 25, stk. 2, nr. 2, TDDDG, art. 6, stk. 1, litra b, GDPR).',
      ),
      t(
        'Der Reiseplaner merkt sich die Kennungen deiner ausgewählten Ziele für diesen Tab im Sitzungsspeicher (sessionStorage, aq:share:travel). Du kannst deine Auswahl dort entfernen oder die Websitedaten löschen. Das Speichern ist für die von dir angeforderte Merkliste notwendig (§ 25 Abs. 2 Nr. 2 TDDDG). Mein berechtigtes Interesse ist es, dir diese Liste bereitzustellen (Art. 6 Abs. 1 lit. f DSGVO).',
        'The planner saves the IDs of your selected places in this tab’s session storage (sessionStorage, aq:share:travel). Remove them in the planner or clear site data. Storage is necessary to provide the list you request under section 25(2) no. 2 TDDDG. My legitimate interest is providing your saved list under Art. 6(1)(f) GDPR.',
        'De reisplanner bewaart de codes van je geselecteerde plekken tijdens deze tabbladsessie (sessionStorage, aq:share:travel). Verwijder ze in de planner of wis de sitegegevens. Deze opslag is nodig voor de gevraagde favorietenlijst (§ 25 lid 2 nr. 2 TDDDG). Mijn gerechtvaardigd belang is je die lijst aanbieden (art. 6 lid 1 onder f AVG).',
        'Rejseplanen gemmer id’er for de valgte steder i fanens sessionslager (sessionStorage, aq:share:travel). Du kan fjerne dem i rejseplanen eller rydde webstedsdata. Lagring er nødvendig for den ønskede huskeliste (§ 25, stk. 2, nr. 2, TDDDG). Min legitime interesse er at stille listen til rådighed for dig (GDPR art. 6, stk. 1, litra f).',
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
  travellerData[2],
  ...privacyRights,
]

export const sections: Record<InfoPage, Section[]> = {
  guide,
  about,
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
