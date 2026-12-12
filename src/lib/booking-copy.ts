import { langs, type Lang } from './contract'
const copy = {
  firstName: 'Vorname|First name|Voornaam|Fornavn',
  lastName: 'Nachname|Last name|Achternaam|Efternavn',
  email: 'E-Mail|Email|E-mail|E-mail',
  phone: 'Telefon|Phone|Telefoon|Telefon',
  street: 'Straße und Hausnummer|Street and number|Straat en huisnummer|Vej og husnummer',
  postalCode: 'Postleitzahl|Postcode|Postcode|Postnummer',
  location: 'Ort|Town or city|Plaats|By',
  country: 'Land|Country|Land|Land',
  arrivalTime: 'Voraussichtliche Ankunft|Expected arrival time|Verwachte aankomsttijd|Forventet ankomsttid',
  payee: 'Überweisung an|Transfer to|Overmaken aan|Overførsel til',
  reference: 'Verwendungszweck|Payment reference|Betalingskenmerk|Betalingsreference',
  method:
    'Zahlung per Überweisung nach Bestätigung|Bank transfer after confirmation|Bankoverschrijving na bevestiging|Bankoverførsel efter bekræftelse',
  consent:
    'Ich akzeptiere die Buchungsbedingungen einschließlich der Stornoregeln.|I accept the booking and cancellation terms.|Ik accepteer de boekings- en annuleringsvoorwaarden.|Jeg accepterer booking- og afbestillingsbetingelserne.',
  order:
    'Zahlungspflichtig buchen|Book with obligation to pay|Boeken met betalingsverplichting|Book med betalingsforpligtelse',
  confirmed: 'Buchung bestätigt|Booking confirmed|Boeking bevestigd|Booking bekræftet',
  pending:
    'Buchungsstatus noch offen. Bitte nicht erneut buchen oder zahlen. Frage mit dieser Nummer bei Iris nach.|Booking status pending. Do not book again or pay. Contact Iris with this reference.|Status nog onbekend. Boek of betaal niet opnieuw. Neem met dit nummer contact op met Iris.|Status er uafklaret. Undlad at booke igen eller betale. Kontakt Iris med dette nummer.',
  declined:
    'Keine Reservierung angelegt. Bitte frage bei Iris an.|No reservation was made. Please contact Iris.|Er is geen reservering gemaakt. Neem contact op met Iris.|Der er ikke foretaget en reservation. Kontakt Iris.',
  cancelled: 'Buchung storniert|Booking cancelled|Boeking geannuleerd|Booking annulleret',
  check: 'Status prüfen|Check status|Status controleren|Tjek status',
  open: 'Zahlung offen|Awaiting payment|Betaling open|Afventer betaling',
  partial: 'Anzahlung eingegangen|Deposit received|Aanbetaling ontvangen|Depositum modtaget',
  paid: 'Aufenthalt bezahlt|Stay paid|Verblijf betaald|Ophold betalt',
  unknown:
    'Zahlungsstatus wird geprüft|Checking payment status|Betaling wordt gecontroleerd|Betaling kontrolleres',
  mailPending:
    'Versand der Bestätigung noch ungeklärt. Bitte frage Iris mit deiner Referenz.|Confirmation delivery is pending. Please contact Iris with the reference.|Ontvangst van de bevestiging is onzeker. Vraag Iris met je referentie.|Bekræftelsen afventer kontrol. Kontakt Iris med referencen.',
  previous: 'Bisher|Previously|Voorheen|Tidligere',
  unpriced:
    'Kein verbindlicher Gesamtpreis. Bitte frage bei Iris an.|Total not confirmed. Please contact Iris.|Totaalprijs nog onbekend. Neem contact op met Iris.|Prisen er ikke bekræftet. Kontakt Iris.',
}
export const bookingCopy = (lang: Lang) =>
  Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, v.split('|')[langs.indexOf(lang)]])) as Record<
    keyof typeof copy,
    string
  >
