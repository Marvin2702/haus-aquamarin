# Tagespreise für die sieben Wohnungen

## Datenabgleich am 12. Dezember 2026

Der öffentliche Hausdienst lieferte für alle sieben Wohnungsschlüssel `200`, `currency=EUR` und `priceBasis=dailyBase` ohne explizites Feld für die Personenzahl. Die folgenden Beträge sind Grundpreise für fünf Nächte zu zweit. Je Wohnung habe ich die Tageswerte vom 15. bis einschließlich 19. addiert und mit einer eigenen Anfrage für Anreise am 15. und Abreise am 20. verglichen. Alle 14 Summen stimmen auf den Cent überein.

| Wohnung | [15.–20. Dezember 2026, 2 Gäste](https://api.nordsee-buesum-fewo.de/availability?arrival=2026-12-15&departure=2026-12-20&guests=2) | [15.–20. März 2027, 2 Gäste](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-20&guests=2) | Mindestaufenthalt am 15. März |
|---|---:|---:|---:|
| Saphir | [550 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=saphir&month=2026-12) | [600 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=saphir&month=2027-03) | 5 Nächte |
| Rubin | [461 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=rubin&month=2026-12) | [460 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=rubin&month=2027-03) | 5 Nächte |
| Opal | [375 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=opal&month=2026-12) | [375 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=opal&month=2027-03) | 5 Nächte |
| Türkis | [600 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=tuerkis&month=2026-12) | [600 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=tuerkis&month=2027-03) | 4 Nächte |
| Topas | [450 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=topas&month=2026-12) | [450 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=topas&month=2027-03) | 5 Nächte |
| Bernstein | [345 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=bernstein&month=2026-12) | [345 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=bernstein&month=2027-03) | 5 Nächte |
| Smaragd | [295 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=smaragd&month=2026-12) | [345 €](https://api.nordsee-buesum-fewo.de/calendar?apartment=smaragd&month=2027-03) | 5 Nächte |

Bei Rubin variiert der Preis im Dezember zwischen 92 und 93 € innerhalb derselben Reise. Bei Smaragd kosten die ersten vier Nächte je 55 € und die fünfte 75 €. Die Anzeige nutzt pro Datum den jeweiligen Tarif. Die Links führen zum veränderlichen Hausdienst. Die [aufgezeichneten Testwerte](../src/server/fixtures.ts) sind lokal für Dezember und März reproduzierbar.

## Anzeige und Grenzen

- Der Server akzeptiert für jede Wohnung nur passende Monatsantworten in EUR mit zusammenhängenden Tagesdaten, passender Preisbasis und gültigem Ablaufdatum. Die am 12. Dezember gelesenen Antworten hatten fünf Minuten Gültigkeit. Ein GET für Mai 2028 war erfolgreich, Juni 2028 ergab HTTP 400. Das Fenster umfasst 18 Monate einschließlich des laufenden Monats.
- Der Preis unter dem Datum gehört zur Nacht, die an diesem Tag beginnt. Eine bereits belegte Übernachtung kann die Abreisegrenze eines vorherigen Aufenthalts sein. Das Kreuz sperrt die Nacht. Ein Strich kennzeichnet fehlende Preise. Mindestaufenthalte werden für die jeweilige Anreise angezeigt, wenn dafür ein Nachweis vorliegt.
- Die Referenzbelegung umfasst zwei Gäste. Abweichende Belegungen, Extras, Kurzreisezuschlag und Kurabgabe erfordern die vollständige Reisepreisprüfung. Auf GitHub steht der Abrufstand am Kalender. Dort erfolgt keine Bestätigung der Belegung. Die produktive Prüfung erfordert den Server.
- Auf dem Server gibt der Kalender nur bei einem positiven Verfügbarkeitsstatus Preise aus. Abgelaufene oder fehlerhafte Monatswerte werden verworfen. Ein Prüfbetrieb verwendet ausdrücklich gekennzeichnete Daten. Mindestaufenthalte werden bei einer allgemeinen Einschränkung für zwei Gäste je Wohnung zusätzlich anhand des jeweiligen Kalenders geprüft. Abschließende Buchung und Angebotsprüfung beziehen sich immer auf den gesamten Aufenthalt.

Das Bedienkonzept orientiert sich am [flexiblen Monatsvergleich von Marriott](https://help.marriott.com/s/article/flexible-date-hotel-search-best-rates) und am [tageweisen Ratenvergleich von Hilton](https://www.hilton.com/en/help-center/reservations/go-hilton-team-member-travel-program/). Die Umsetzung ist projektspezifisch.

## Prüfungen

Vor der Datumsauswahl zeigt die Übersicht für zwei Gäste den üblichen Nachtpreis. Dafür muss ein Betrag in den kommenden 365 Tagen bei mehr als der Hälfte der bepreisten Nächte vorkommen. Zusätzlich muss es mindestens einen durchgehend so bepreisten Zeitraum geben, der die Mindestdauer erfüllt und keinen Kurzreisezuschlag auslöst. Fehlt diese Grundlage, steht dort „Auf Anfrage“. Der Hinweis enthält keine Belegungszusage.

Nach der Suche zählt nur der gewählte Aufenthalt. Bei einem zu kurzen Aufenthalt nennt die Vorschau mögliche Abreisetage für die sichtbaren Wohnungen. Die Reise ändert sich erst mit Auswahl eines Termins. Der Vergleich sortiert dann nach dem Reisepreis und stellt nicht passende Wohnungen hinten an.

- `npm test` prüft die APIs, ungültige Zuordnungen, zu alte Antworten und den isolierten Belegungsstand.
- `npx playwright test tests/calendar-prices.spec.ts` prüft die Auswahl über beide Kalender für alle sieben Wohnungen, wechselnde Tagespreise, Abreisen am Belegungswechsel und fehlende Monatswerte.
