import type { Lang } from './contract'
const copy = {
  earlier: '{n} Tage früher|{n} days earlier|{n} dagen eerder|{n} dage tidligere',
  later: '{n} Tage später|{n} days later|{n} dagen later|{n} dage senere',
  beforeNY:
    'Abreise vor Silvester|Leaving before New Year’s Eve|Vertrek vóór oudejaarsavond|Afrejse før nytårsaften',
  sameCheckIn: 'Gleiche Anreise|Same check-in date|Zelfde aankomstdag|Samme ankomstdag',
  home: 'Startseite|Home|Home|Forside',
  apartments: 'Wohnungen|Apartments|Appartementen|Lejligheder',
  guide: 'Büsum entdecken|Explore Büsum|Ontdek Büsum|Oplev Büsum',
  arrival: 'Anreise|Getting here|Route|Sådan finder du os',
  contact: 'Kontakt|Contact|Contact|Kontakt',
  longstay: 'Langzeitaufenthalte|Long stays|Lang verblijf|Længere ophold',
  faq: 'Häufige Fragen|FAQs|Veelgestelde vragen|Ofte stillede spørgsmål',
  legal: 'Impressum|Legal notice|Colofon|Kolofon',
  privacy: 'Datenschutz|Privacy|Privacy|Privatliv',
  terms: 'Buchungsbedingungen|Booking terms|Boekingsvoorwaarden|Bookingvilkår',
  checkout: 'Deine Reise|Your stay|Je verblijf|Dit ophold',
  nav: 'Menü|Menu|Menu|Menu',
  skip: 'Zum Inhalt|Skip to content|Naar inhoud|Gå til indhold',
  lang: 'Sprache|Language|Taal|Sprog',
  close: 'Schließen|Close|Sluiten|Luk',
  intro:
    'Sieben Ferienwohnungen in Büsum an der Perlebucht|Seven holiday apartments in Büsum by Perlebucht lagoon|Zeven vakantieappartementen in Büsum bij de Perlebucht|Syv ferielejligheder i Büsum ved Perlebucht',
  title: 'Ferienwohnungen|Holiday apartments|Vakantieappartementen|Ferielejligheder',
  place: 'in Büsum|in Büsum|in Büsum|i Büsum',
  location: 'Nordsee · Perlebucht|North Sea · Perlebucht|Noordzee · Perlebucht|Nordsøen · Perlebucht',
  sub: 'Sieben Wohnungen, nur fünf Gehminuten zur Familienlagune. Hunde sind herzlich willkommen.|Seven apartments, a five-minute walk from the lagoon. Dogs are welcome.|Zeven appartementen op vijf minuten lopen van de lagune. Honden zijn welkom.|Syv lejligheder, fem minutters gang fra lagunen. Hunde er velkomne.',
  view: 'Wohnungen ansehen|Explore apartments|Bekijk appartementen|Se lejlighederne',
  heading: 'Unsere Ferienwohnungen|Our apartments|Onze appartementen|Vores ferielejligheder',
  comparison: 'Wohnungen vergleichen|Compare apartments|Vergelijk appartementen|Sammenlign lejligheder',
  rooms: 'Schlafzimmer|bedrooms|slaapkamers|soveværelser',
  room: 'Schlafzimmer|bedroom|slaapkamer|soveværelse',
  guests: 'Gäste|Guests|Gasten|Gæster',
  guest: 'Gast|Guest|Gast|Gæst',
  arrivalDate: 'Anreise|Check-in|Aankomst|Ankomst',
  departure: 'Abreise|Check-out|Vertrek|Afrejse',
  pick: 'Datum wählen|Select date|Kies datum|Vælg dato',
  group: 'Reisegruppe|Your group|Reisgezelschap|Rejseselskab',
  people: 'Gäste & Hunde|Guests & dogs|Gasten en honden|Gæster og hunde',
  adults: 'Erwachsene (ab 18)|Adults (18+)|Volwassenen (18+)|Voksne (18+)',
  teens: 'Jugendliche (16–17)|Teens (16–17)|Jongeren (16–17)|Unge (16–17)',
  children: 'Kinder (3–15)|Children (3–15)|Kinderen (3–15)|Børn (3–15)',
  infants: 'Kleinkinder (0–2)|Infants (0–2)|Kleintjes (0–2)|Småbørn (0–2)',
  dogs: 'Hunde|Dogs|Honden|Hunde',
  dog: 'Hund|Dog|Hond|Hund',
  noDog: 'ohne Hund|no dogs|geen hond|uden hund',
  occupancy:
    'Jeder ab 3 Jahren braucht einen regulären Schlafplatz. Bitte stimme die Schlafplätze für Kleinkinder mit Iris ab.|Everyone aged 3 or over needs a regular bed. Check sleeping arrangements for infants with Iris.|Vanaf 3 jaar telt ieder kind mee voor de bezetting. Overleg met Iris over slaapplaatsen voor kleintjes.|Alle fra 3 år tæller med i belægningen. Aftal sovepladser til de mindste med Iris.',
  apply: 'Übernehmen|Apply|Toepassen|Anvend',
  search: 'Verfügbarkeit & Preise|Availability & prices|Beschikbaarheid en prijzen|Ledighed og priser',
  extras: 'Wäsche & Extras|Linen & extras|Linnengoed en extra’s|Linned og tilvalg',
  own: 'Bring deine eigene Wäsche mit oder wähle Sets für den Aufenthalt.|Bring your own linen and towels or add sets for your stay.|Neem zelf beddengoed en handdoeken mee of kies sets voor je verblijf.|Medbring selv sengelinned og håndklæder, eller vælg sæt til opholdet.',
  bring:
    'Du bringst Bettwäsche und Handtücher mit.|Bring your own bed linen and towels.|Je neemt zelf beddengoed en handdoeken mee.|Du medbringer selv sengelinned og håndklæder.',
  dogFees:
    'Für den ersten Hund zahlst du {a}, für den zweiten zusätzlich {b} pro Aufenthalt.|The first dog costs {a} per stay. A second dog costs an extra {b}.|De eerste hond kost {a} per verblijf. Voor de tweede betaal je {b} extra.|Den første hund koster {a} pr. ophold. For den anden betaler du yderligere {b}.',
  saveError:
    'Dein Browser kann die Reise nicht speichern. Erlaube Sitzungsdaten oder kontaktiere Iris.|Your browser cannot save this trip. Enable session storage or contact Iris.|Je browser kan deze reis niet opslaan. Sta sessieopslag toe of neem contact op met Iris.|Din browser kan ikke gemme rejsen. Tillad sessionslagring eller kontakt Iris.',
  linen: 'Bettwäsche|Bed linen|Beddengoed|Sengelinned',
  towels: 'Handtuchpaket|Towel set|Handdoekenpakket|Håndklædesæt',
  cot: 'Babybett|Travel cot|Babybed|Barneseng',
  chair: 'Hochstuhl|High chair|Kinderstoel|Høj stol',
  reduced: 'Ermäßigt|Reduced rate|Korting|Nedsat sats',
  exempt: 'Befreit|Exempt|Vrijgesteld|Fritaget',
  discounts:
    'Kurabgabe ab 16 Jahren|Visitor tax from age 16|Toeristenbelasting vanaf 16 jaar|Turistafgift fra 16 år',
  discountHelp:
    'Nur Personen ab 16 mit Nachweis zählen. Alle anderen ab 16 zahlen den vollen Satz. An- und Abreisetag zählen mit.|Only count guests aged 16+ who have proof of eligibility. Others aged 16+ pay the full rate. Arrival and departure days both count.|Tel alleen gasten vanaf 16 met een geldig bewijs. Andere gasten vanaf 16 betalen het volle tarief. Aankomst en vertrek tellen mee.|Tæl kun gæster fra 16 år med dokumentation. Andre fra 16 år betaler fuld sats. Både ankomst- og afrejsedag tæller med.',
  rules: 'Tarife und Nachweise|Rates and proof|Tarieven en bewijs|Takster og dokumentation',
  invalid:
    'Prüfe Datum, Gäste und Extras. Die Abreise muss nach der Anreise liegen.|Check dates, guests and extras. Check-out must be after check-in.|Controleer data, gasten en extra’s. Vertrek moet na aankomst zijn.|Tjek datoer, gæster og tilvalg. Afrejse skal være efter ankomst.',
  checking:
    'Wir prüfen deine Reise …|Checking your stay …|We controleren je verblijf …|Vi tjekker dit ophold …',
  available: 'Verfügbar|Available|Beschikbaar|Ledig',
  occupied: 'Belegt|Booked|Bezet|Optaget',
  minimum: 'Mindestaufenthalt|Minimum stay|Minimumverblijf|Minimumsophold',
  nights: 'Nächte|nights|nachten|nætter',
  night: 'Nacht|night|nacht|nat',
  restriction:
    'Für diese Daten nicht direkt buchbar|Direct booking unavailable for these dates|Op deze data niet direct te boeken|Kan ikke bookes direkte på disse datoer',
  capacity: 'Zu wenig Schlafplätze|Not enough beds|Te weinig slaapplaatsen|For få sovepladser',
  late: 'Kurzfristig nur auf Anfrage|Short notice, please enquire|Lastminute, alleen op aanvraag|Kort varsel, send en forespørgsel',
  request: 'Auf Anfrage|On request|Op aanvraag|På forespørgsel',
  error:
    'Keine Verbindung zur Preisabfrage. Prüfe dein Netz und versuche es erneut.|Cannot retrieve prices. Check your connection and try again.|Prijzen niet bereikbaar. Controleer je verbinding en probeer opnieuw.|Priserne kan ikke hentes. Tjek forbindelsen og prøv igen.',
  none: 'Keine Wohnung für diese Reise frei buchbar|No apartment can be booked for this stay|Geen appartement te boeken voor dit verblijf|Ingen lejligheder kan bookes til dette ophold',
  alternate: 'Geprüfte Alternative|Available alternative|Beschikbaar alternatief|Ledigt alternativ',
  change: 'Reise ändern|Change stay|Verblijf wijzigen|Ret ophold',
  accept: 'Daten übernehmen|Use these dates|Neem data over|Brug datoerne',
  compare5:
    'Mit fünf Nächten vergleichen|Compare with five nights|Vergelijk met vijf nachten|Sammenlign med fem nætter',
  cheaper:
    'Günstiger mit einer Nacht mehr|Save with an extra night|Goedkoper met een extra nacht|Billigere med en ekstra nat',
  noAlt:
    'Kein passender Ersatztermin gefunden. Ändere bitte deine Daten oder frage Iris.|No suitable alternative found. Change your dates or ask Iris.|Geen geschikt alternatief gevonden. Wijzig de data of vraag het Iris.|Ingen egnede datoer fundet. Prøv andre datoer eller spørg Iris.',
  detail: 'Wohnung ansehen|View apartment|Bekijk appartement|Se lejlighed',
  photos: 'Alle Fotos|All photos|Alle foto’s|Alle billeder',
  next: 'Nächstes Bild|Next photo|Volgende foto|Næste billede',
  prev: 'Vorheriges Bild|Previous photo|Vorige foto|Forrige billede',
  amenities: 'Ausstattung|Amenities|Voorzieningen|Faciliteter',
  notes: 'Gut zu wissen|Good to know|Goed om te weten|Godt at vide',
  grid: 'Raster|Grid|Raster|Gitter',
  list: 'Liste|List|Lijst|Liste',
  calendar:
    'Tagespreise für zwei Gäste|Nightly rates for two guests|Nachtprijzen voor twee gasten|Døgnpriser for to gæster',
  month: 'Monat|Month|Maand|Måned',
  rates:
    'Zur Orientierung, ohne Zuschläge. Wähle einen Anreisetag und prüfe den Reisepreis.|Indicative rates before fees. Choose a check-in date and check the price for your stay.|Richtprijzen zonder toeslagen. Kies je aankomstdag en controleer de reissom.|Vejledende priser uden tillæg. Vælg ankomstdag og tjek prisen for opholdet.',
  review: 'Zur Reiseübersicht|Review stay|Bekijk je verblijf|Se dit ophold',
  total: 'Gesamtpreis|Total cost|Totaalprijs|Pris i alt',
  base: 'Unterkunft|Accommodation|Verblijf|Leje',
  short:
    'Kurzreisezuschlag (1–4 Nächte)|Short stay fee (1–4 nights)|Toeslag kort verblijf (1–4 nachten)|Korttidstillæg (1–4 nætter)',
  stay: 'An Haus Aquamarin|Payable to Haus Aquamarin|Aan Haus Aquamarin|Til Haus Aquamarin',
  tax: 'Kurabgabe vor Ort|Visitor tax on arrival|Toeristenbelasting ter plaatse|Turistafgift ved ankomst',
  plus: 'zzgl. Kurabgabe, Tarif noch offen|plus visitor tax, rate pending|excl. toeristenbelasting, tarief nog onbekend|plus turistafgift, sats endnu ukendt',
  incl: 'inkl. Kurabgabe|incl. visitor tax|incl. toeristenbelasting|inkl. turistafgift',
  included:
    'WLAN und Parkplatz inklusive.|Wi-Fi and parking included.|Wifi en parkeren inbegrepen.|Wi-fi og parkering er inkluderet.',
  breakdown: 'Preisdetails|Price breakdown|Prijsoverzicht|Prisoversigt',
  payment: 'Zahlung an Iris|Payment to Iris|Betaling aan Iris|Betaling til Iris',
  deposit: 'Anzahlung bis|Deposit by|Aanbetaling uiterlijk|Depositum senest',
  balance: 'Restbetrag bis|Balance by|Restbedrag uiterlijk|Restbeløb senest',
  due: 'Bei Buchung fällig|Due on booking|Bij boeking verschuldigd|Betales ved booking',
  town: 'Die Kurabgabe zahlst du bei Anreise separat an Iris für die Gemeinde. An- und Abreise zählen mit, insgesamt {days} Kalendertage.|Pay visitor tax separately to Iris for the municipality on arrival. The {days} days include arrival and departure.|Betaal bij aankomst de toeristenbelasting apart aan Iris voor de gemeente. Aankomst en vertrek tellen mee, in totaal {days} kalenderdagen.|Betal turistafgiften særskilt til Iris for kommunen ved ankomst. Ankomst og afrejse tæller med, i alt {days} kalenderdage.',
  cancel: 'Stornierung|Cancellation|Annulering|Afbestilling',
  free: 'Kostenfrei bis einschließlich|Free up to and including|Gratis tot en met|Gratis til og med',
  now: 'Kosten bei Stornierung heute|Cost of cancelling today|Annuleringskosten vandaag|Afbestillingspris i dag',
  policy:
    '29–15 Tage vorher 50 %, ab 14 Tagen 90 %. Eine Ersatzvermietung wird angerechnet. Vorläufige Basis inkl. Extras ohne Kurabgabe|50% from 29 to 15 days before arrival, 90% from 14 days. Reletting is credited. Provisional basis including extras, excluding visitor tax|29–15 dagen vooraf 50%, vanaf 14 dagen 90%. Nieuwe verhuur wordt verrekend. Voorlopig bedrag inclusief extra’s, exclusief toeristenbelasting|29–15 dage før ankomst 50 %, fra 14 dage 90 %. Genudlejning modregnes. Foreløbigt grundlag inkl. tilvalg, ekskl. turistafgift',
  fixture:
    'Testdaten · keine Live-Verfügbarkeit|Test data · no live availability|Testgegevens · geen actuele beschikbaarheid|Testdata · ingen liveoplysninger',
  live: 'Aktuelle Verfügbarkeit · vorläufige Preise|Live availability · provisional prices|Actuele beschikbaarheid · voorlopige prijzen|Liveledighed · foreløbige priser',
  sim: 'Vorschau · Keine Reservierung oder Zahlung|Preview · No reservation or payment|Voorbeeld · Geen reservering of betaling|Forhåndsvisning · Ingen reservation eller betaling',
  consent:
    'Ich habe die vorläufigen Bedingungen und Kosten für den Test geprüft.|I have reviewed the provisional terms and charges for this test.|Ik heb de voorlopige voorwaarden en kosten voor de test gecontroleerd.|Jeg har gennemgået de foreløbige vilkår og priser for testen.',
  book: 'Buchung simulieren|Simulate booking|Boeking simuleren|Simulér booking',
  inquire: 'Unverbindlich anfragen|Send an enquiry|Vrijblijvend aanvragen|Send forespørgsel',
  expiry: 'Angebot gültig bis|Quote valid until|Prijs geldig tot|Tilbud gælder indtil',
  expired:
    'Angebot abgelaufen. Bitte erneut prüfen.|Quote expired. Please check again.|Aanbod verlopen. Controleer opnieuw.|Tilbuddet er udløbet. Tjek igen.',
  changed:
    'Angebot geändert. Prüfe die neuen Kosten und bestätige erneut.|Quote changed. Review the new cost and confirm again.|Aanbod gewijzigd. Controleer de nieuwe kosten en bevestig opnieuw.|Tilbuddet er ændret. Tjek den nye pris og bekræft igen.',
  unavailable:
    'Inzwischen nicht mehr verfügbar. Wähle eine andere Reise.|No longer available. Choose a different stay.|Niet meer beschikbaar. Kies een ander verblijf.|Ikke længere ledig. Vælg et andet ophold.',
  pending:
    'Vorgang wird geprüft. Bitte keine weitere Buchung starten.|Checking status. Do not start a new booking.|We controleren de status. Start geen nieuwe boeking.|Vi tjekker status. Start ikke en ny booking.',
  simulated:
    'Test abgeschlossen. Keine Reservierung, keine Zahlung.|Test complete. No reservation or payment.|Test voltooid. Geen reservering of betaling.|Test afsluttet. Ingen reservation eller betaling.',
  retry: 'Erneut prüfen|Check again|Opnieuw controleren|Tjek igen',
}
export type Strings = Record<keyof typeof copy, string>
export function strings(lang: Lang): Strings {
  const pos = ['de', 'en', 'nl', 'da'].indexOf(lang)
  return Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, v.split('|')[pos]])) as Strings
}
