import type { Lang } from './contract'
import { policy } from './policy'

const { shortStayMaxNights, cancellation, tax } = policy
const feeDays = cancellation.freeDaysBeforeArrival - 1
const percent = cancellation.latePercent
const age = tax.minimumAge
const transfer = {
  'bank-transfer': 'Überweisung an Iris|Bank transfer to Iris|Overboeking naar Iris|Bankoverførsel til Iris',
}[policy.payment.method]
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
  about: 'Über mich|About me|Over mij|Om mig',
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
  sub: 'Moin, schön, dass du da bist! Von meinen sieben Wohnungen läufst du fünf Minuten zur Familienlagune. Bring deinen Hund gern mit.|Welcome! My seven apartments are a five-minute walk from the lagoon. Your dog is welcome too.|Wat leuk dat je er bent! Vanuit mijn zeven appartementen loop je in vijf minuten naar de lagune. Je hond is ook welkom.|Dejligt at se dig! Fra mine syv lejligheder er der fem minutters gang til lagunen. Tag gerne din hund med.',
  view: 'Wohnungen ansehen|Explore apartments|Bekijk appartementen|Se lejlighederne',
  heading: 'Alle 7 Wohnungen|All 7 apartments|Alle 7 appartementen|Alle 7 lejligheder',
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
    'Ab 3 Jahren braucht jeder Gast einen regulären Schlafplatz. Für die Kleinsten schauen wir gemeinsam, wo sie schlafen können. Melde dich dafür bitte bei mir.|Everyone aged 3 or over needs a regular bed. If you’re bringing a little one, get in touch so we can work out where they’ll sleep.|Vanaf 3 jaar heeft elke gast een gewone slaapplaats nodig. Reis je met een kleintje? Neem even contact met me op, dan kijken we samen waar je kindje kan slapen.|Alle fra 3 år skal have en almindelig soveplads. Rejser du med et lille barn, så skriv til mig, så vi kan finde en soveplads sammen.',
  apply: 'Übernehmen|Apply|Toepassen|Anvend',
  search: 'Verfügbarkeit & Preise|Availability & prices|Beschikbaarheid en prijzen|Ledighed og priser',
  extras: 'Wäsche & Extras|Linen & extras|Linnengoed en extra’s|Linned og tilvalg',
  own: 'Bring deine eigene Wäsche mit oder wähle Sets für den Aufenthalt.|Bring your own linen and towels or add sets for your stay.|Neem zelf beddengoed en handdoeken mee of kies sets voor je verblijf.|Medbring selv sengelinned og håndklæder, eller vælg sæt til opholdet.',
  bring:
    'Du bringst Bettwäsche und Handtücher mit.|Bring your own bed linen and towels.|Je neemt zelf beddengoed en handdoeken mee.|Du medbringer selv sengelinned og håndklæder.',
  dogFees: `Für den ersten Hund zahlst du {a} pro Aufenthalt, für jeden weiteren {b} zusätzlich.|The first dog costs {a} per stay. Each additional dog costs {b}.|De eerste hond kost {a} per verblijf. Voor elke volgende hond betaal je {b} extra.|Den første hund koster {a} pr. ophold. Hver ekstra hund koster {b}.`,
  saveError:
    'Dein Browser kann die Reise nicht speichern. Erlaube Sitzungsdaten oder kontaktiere Iris.|Your browser cannot save this trip. Enable session storage or contact Iris.|Je browser kan deze reis niet opslaan. Sta sessieopslag toe of neem contact op met Iris.|Din browser kan ikke gemme rejsen. Tillad sessionslagring eller kontakt Iris.',
  linen: 'Bettwäsche|Bed linen|Beddengoed|Sengelinned',
  towels: 'Handtuchpaket|Towel set|Handdoekenpakket|Håndklædesæt',
  cot: 'Babybett|Travel cot|Babybed|Barneseng',
  chair: 'Hochstuhl|High chair|Kinderstoel|Høj stol',
  reduced: 'Ermäßigt|Reduced rate|Korting|Nedsat sats',
  exempt: 'Befreit|Exempt|Vrijgesteld|Fritaget',
  discounts: `Kurabgabe ab ${age} Jahren|Visitor tax from age ${age}|Toeristenbelasting vanaf ${age} jaar|Turistafgift fra ${age} år`,
  discountHelp: `Zähle nur Gäste ab ${age} mit Nachweis. Die Angaben gelten für die gesamte Reise. Bei früheren Zahlungen im selben Jahr oder einem Geburtstag mit Tarifwechsel frag bitte Iris.|Count only guests aged ${age}+ with proof. These details apply to the whole stay. Ask Iris if you have already paid tax this year or if a birthday changes your rate.|Tel alleen gasten vanaf ${age} jaar met een bewijs. Dit geldt voor het hele verblijf. Vraag Iris om advies als je dit jaar al hebt betaald of als een verjaardag het tarief verandert.|Tæl kun gæster fra ${age} år med dokumentation. Oplysningerne gælder hele opholdet. Spørg Iris, hvis du har betalt tidligere på året, eller hvis en fødselsdag ændrer taksten.`,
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
  short: `Kurzreisezuschlag (1–${shortStayMaxNights} Nächte)|Short stay fee (1–${shortStayMaxNights} nights)|Toeslag kort verblijf (1–${shortStayMaxNights} nachten)|Korttidstillæg (1–${shortStayMaxNights} nætter)`,
  stay: 'An Haus Aquamarin|Payable to Haus Aquamarin|Aan Haus Aquamarin|Til Haus Aquamarin',
  tax: 'Kurabgabe vor Ort|Visitor tax on arrival|Toeristenbelasting ter plaatse|Turistafgift ved ankomst',
  plus: 'zzgl. Kurabgabe, Tarif noch offen|plus visitor tax, rate pending|excl. toeristenbelasting, tarief nog onbekend|plus turistafgift, sats endnu ukendt',
  incl: 'inkl. Kurabgabe|incl. visitor tax|incl. toeristenbelasting|inkl. turistafgift',
  included:
    'WLAN und Parkplatz inklusive.|Wi-Fi and parking included.|Wifi en parkeren inbegrepen.|Wi-fi og parkering er inkluderet.',
  breakdown: 'Preisdetails|Price breakdown|Prijsoverzicht|Prisoversigt',
  payment: transfer,
  deposit: 'Anzahlung bis|Deposit by|Aanbetaling uiterlijk|Depositum senest',
  balance: 'Restbetrag bis|Balance by|Restbedrag uiterlijk|Restbeløb senest',
  due: 'Bei Buchung fällig|Due on booking|Bij boeking verschuldigd|Betales ved booking',
  town: `Die Kurabgabe ist bei Anreise separat fällig. Du zahlst sie spätestens am Folgetag an Iris und erhältst deine Gästekarte. An- und Abreise zählen mit, insgesamt {days} Kalendertage.|Visitor tax is due separately on arrival. Pay Iris by the following day to receive your guest card. The {days} days include arrival and departure.|De toeristenbelasting is bij aankomst apart verschuldigd. Betaal Iris uiterlijk de volgende dag en ontvang je gastenkaart. Aankomst en vertrek tellen mee, in totaal {days} kalenderdagen.|Turistafgiften forfalder særskilt ved ankomst. Betal Iris senest dagen efter og få dit gæstekort. Ankomst og afrejse tæller med, i alt {days} kalenderdage.`,
  cancel: 'Stornierung|Cancellation|Annulering|Afbestilling',
  free: 'Kostenfrei bis einschließlich|Free up to and including|Gratis tot en met|Gratis til og med',
  now: 'Kosten bei Stornierung heute|Cost of cancelling today|Annuleringskosten vandaag|Afbestillingspris i dag',
  policy: `Ab ${feeDays} Tagen vor Anreise und bei Nichtanreise zahlst du ${percent} %. Eine Ersatzvermietung wird angerechnet. Grundlage inkl. Kurzreisezuschlag und Extras, ohne Kurabgabe|If you cancel ${feeDays} days or less before arrival or do not arrive, you pay ${percent}%. Reletting is credited. The fee applies to the stay including the short stay fee and extras, excluding visitor tax|Bij annulering ${feeDays} dagen of korter voor aankomst of als je niet komt, betaal je ${percent}%. Nieuwe verhuur wordt verrekend. We rekenen met de prijs inclusief toeslag voor kort verblijf en extra’s, exclusief toeristenbelasting|Afbestiller du ${feeDays} dage eller mindre før ankomst, eller udebliver du, betaler du ${percent} %. Genudlejning modregnes. Grundlaget omfatter korttidstillæg og tilvalg, men ikke turistafgift`,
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
