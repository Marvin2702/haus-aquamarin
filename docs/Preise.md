# Preise, Abnahme und Betrieb

Stand 12. Dezember 2026. **Die Direktsimulation ist nur für die Vorschau freigegeben.** Ein öffentlicher Betrieb zeigt eine Anfrage. Es gibt keinen Smoobu-Schreibadapter, keinen Zahlungseinzug und keine Buchungsbestätigung für Gäste. Sämtliche Beispielbeträge unten stammen aus festgehaltenen Prüfständen.

## Was kostet die Reise?

Die mitgelieferten Spuren vom 9. Dezember enthalten unter `Iris-Reise.zip` und `Iris-Ausweichtermin.zip` die Antworten auf die Verfügbarkeitsabfragen. Der erneute GET-Abgleich am 12. Dezember bestätigte die relevanten Basispreise. Die aufgezeichneten Antworten für A bis D liegen platzsparend in [fixtures.ts](../src/server/fixtures.ts). Der Prüflauf nutzt zwei Erwachsene, einen Hund und eigene Wäsche, sofern nicht anders angegeben.

| Reiseziel und Termin | Basis | Kurzreise | Hund | An Iris für den Aufenthalt | Kurabgabe separat | Soll / Ist gesamt |
|---|---:|---:|---:|---:|---:|---:|
| A · Saphir, 14.–17.12.26 | 330,00 | 85,00 | 46,00 | 461,00 | 22,40 | 483,40 / 483,40 € |
| A · Rubin, 14.–17.12.26 | 276,00 | 85,00 | 46,00 | 407,00 | 22,40 | 429,40 / 429,40 € |
| B · Smaragd, 14.–18.12.26 | 220,00 | 85,00 | 46,00 | 351,00 | 28,00 | 379,00 / 379,00 € |
| B · Smaragd, 14.–19.12.26 | 275,00 | 0,00 | 46,00 | 321,00 | 33,60 | 354,60 / 354,60 € |
| C · Saphir, 15.–20.03.27, ohne Hund | 600,00 | 0,00 | 0,00 | 600,00 | offen | 600,00 / 600,00 € zuzüglich Abgabe |
| D · Türkis, 27.–30.12.26 | 360,00 | 85,00 | 46,00 | 491,00 | 32,00 | 523,00 / 523,00 € |

Saphir kostet bei vier Nächten mit Hund 599,00 €, bei fünf Nächten 629,60 €. Für Smaragd spart die Verlängerung 24,40 €. Der berechnete Preisvorteil gilt nur für diese beiden konkret abgefragten Aufenthalte.

### Preisregeln für Iris

- **Grundpreis und freie Termine** werden in Smoobu gepflegt. Die [Aufenthaltssuche](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-20&guests=2) liefert den Grundpreis bereits für die Zahl der Gäste ab drei Jahren. Im Fall A steigen die Grundpreise für Saphir bei drei bzw. vier regulären Plätzen auf 375 bzw. 420 €. Diese Belegungsaufschläge werden kein zweites Mal hinzugerechnet. Kinder von 0 bis 2 werden separat gezählt. Mindestens eine erwachsene Person muss dabei sein. Ob je Wohnung bis zu zwei zusätzliche Kleinkinder erlaubt sind, muss Iris bestätigen.
- **Zuschläge und Extras** stehen als `extrasCents` in [contract.ts](../src/lib/contract.ts). Die Berechnung in [pricing.ts](../src/server/pricing.ts) arbeitet ausschließlich mit Cent. Für eine bis vier Nächte fallen einmalig 85 € an. Der erste Hund kostet 46 €, der zweite zusätzlich 23 €. Pro gewählter Einheit sind 12 € für Wäsche und 9 € für Handtücher vorgesehen. Babybett und Hochstuhl kosten je 5 €. Grundlage sind [Hausregeln](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/booking-policy.mjs), [Extras](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/extras.mjs) und die historische Formularaufzeichnung. Diese belegt eine manuell abwählbare Pflichtgebühr. Das Formular zeigte für A zunächst 376 € mit Hund. Erst die Wahl des Zuschlags ergab 461 €. Im neuen Modell lässt sich die Pflichtgebühr nicht abwählen.
- **Vor Freigabe** in den Kontoeinstellungen für jede Wohnung prüfen, ob Extras, Reinigung, Pflichtzuschläge und etwaige Steuern bereits enthalten sind. Der Hausdienst gibt keine Einzelpositionen heraus. Ein zukünftiger Wechsel der Smoobu-Konfiguration erfordert daher gleichzeitig eine Anpassung der Preisregeln. Je Änderung die Konstante `VERSION` erhöhen, die angezeigten Beträge und Sprachen abgleichen und die Testfälle wiederholen.
- **Zeitgrenze** laut [Iris](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/lib/booking-window.mjs) ist 16 Uhr Berliner Zeit am Vortag einschließlich des exakten Zeitpunkts. Danach ist nur eine kurzfristige Anfrage möglich. Tests decken 15:59:59,999, 16:00:00,000 und 16:00:00,001 einschließlich der Zeitumstellungen ab.

### Abgabe, Zahlung und Storno

Die [amtliche Tarifübersicht](https://www.buesum.de/urlaub-planen/buesumer-gaestekarte), die [Lesefassung der Kurabgabesatzung vom 06.11.2025](https://www.buesum.de/fileadmin/Mediendatenbank/PDF/Dokumente/251114-Kurabgabesatzung-2026-webKA01.pdf) und der [Büsumer Gästekartenshop](https://tagesgaestekarte.buesum.de/Tagesgaestekarte-Erwachsene/TGK2026.W) belegen die Rechnung einschließlich An- und Abreisetag. Unter 16-Jährige sind befreit. Der Buchungsweg fragt nur Zahlen für reguläre, ermäßigte und befreite Personen ab. Für Nachweise und Sonderfälle gelten die §§ 3 bis 5 der Satzung.

| Zeitraum laut Satzung | Pro Tag ab 16 | Ermäßigt |
|---|---:|---:|
| 01.–07.01., 01.04.–31.10. und 25.–31.12. | 4,00 € | 2,80 € |
| 08.01.–31.03. und 01.11.–24.12. | 2,80 € | 2,00 € |
| Grenze je Person und Kalenderjahr | 112,00 € | 78,40 € |

Die Prüfung berücksichtigt nur diese Reise. Weitere Aufenthalte im Kalenderjahr, bereits gezahlte Beträge, tageweise Befreiungen und Alterswechsel während des Aufenthalts sind mit Iris zu klären. Der geprüfte Tarifhorizont reicht bis einschließlich 07.01.2027. Das ist kein behauptetes Außerkrafttreten der Satzung. Für spätere Reisetage wird die Abgabe bis zur erneuten Prüfung offengelassen. Bei ungeklärtem Betrag sind `tax` und `total` beide `null`. Laut § 6 ist die Abgabe bei Ankunft fällig, spätestens am Folgetag an die Vermieterin zu zahlen. Die tatsächliche Einzugspraxis ist mit ihr abzustimmen.

**Vorschauannahme für Anzahlung und Storno.** Die [aktuell verlinkten AGB vom 30.01.2026, §§ 4 und 5](https://www.nordsee-buesum-fewo.de/ueber-mich#AGBundBuchungsbedingungen) und [Marvins Fassung](https://github.com/Marvin2702/Borck/blob/1a84d1e605ce0b51ec0dc79555c663109cfd3980/src/data/legal.ts) setzen 50 € Anzahlung innerhalb von sieben Tagen nach Bestätigung und die Restzahlung 30 Tage vor Anreise an. Bei näher liegender Restfälligkeit wird die Anzahlung vorgezogen, ab 30 Tagen vor Anreise ist alles sofort fällig. Bis einschließlich 30 Tage vor Anreise ist die Stornierung kostenlos. Bei 29 bis 15 Tagen fallen 50 % an, danach bzw. bei Nichtanreise 90 %. Die Vorschau rechnet vor Anrechnung einer Ersatzvermietung mit dem Aufenthalt einschließlich Extras und Pflichtzuschlag ohne Kurabgabe. Das ergibt bei A am 09.12.2026 sofort 461 € für Iris und bei Storno 414,90 €. Die Abgabe von 22,40 € kommt beim Aufenthalt separat hinzu.

**Offene Entscheidung.** Der [Entwurf der Gastgeberin vom 04.12.2026](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/legal/agb.md) nennt bereits ab 29 Tagen 90 % und nimmt ersparte Extras aus. Wären für A sämtliche Extras ausgenommen und der Zuschlag Bestandteil des Unterkunftspreises, ergäbe sich stattdessen 373,50 €. Iris muss Fassung, Bemessungsgrundlage, Zahlarten, Zahlungszeitpunkte, Ermäßigungen und Kontodarstellung gemeinsam freigeben. Die Vorschau ist keine Bestätigung der Rechtswirksamkeit.

## Was wurde extern geprüft?

Die aktuelle Saphir-Antwort enthält teilweise nur die Kennzeichnung dailyBase statt einer expliziten Bezugsbelegung. Der Server akzeptiert diese ältere Variante nur für Saphir in EUR. [Die geprüfte Zweierbelegung](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/calendar-bases.mjs) und die Summe von fünf Tagespreisen passen zum unabhängig abgefragten Aufenthaltsgrundpreis von 600 €. Ein anderes Preisformat, eine abweichende Belegung oder ein abgelaufener Datensatz wird verworfen. Ein zusätzlicher Vertragstest sichert beide Varianten ab.

- Das [Smoobu-Handbuch](https://support.smoobu.com/hc/de/articles/360010836700-Wie-baue-ich-das-Buchungssystem-in-meine-Webseite-ein) erläutert den Einbau aus dem eigenen Konto und den wohnungsbezogenen Parameter `apartmentId`. Ein vollständiger Kontonachweis für Datumsangaben, alle Altersgruppen, Hunde, Extras und zwingende Zuschläge aller sieben Wohnungen fehlt. Die dokumentierte Preisabweichung reicht aus, um die fremde Buchungsmaschine nicht freizugeben. Keine zusätzlichen URL-Parameter geraten. Als Referenz dienen die [Smoobu-Lese-API](https://docs.smoobu.com/#smoobu-availability) und [Iris’ Pilot](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/server/booking/service.mjs).
- Live geprüft am 12.12.2026 mit serverseitigem GET ohne Origin. [Drei Nächte ab 15.03.2027](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-18&guests=2) ergaben siebenmal `restriction`. Erst der [Saphir-Kalender](https://api.nordsee-buesum-fewo.de/calendar?apartment=saphir&month=2027-03) bestätigte für diese Wohnung 120 € pro Nacht bei zwei Gästen und mindestens fünf Nächte. Alle sechs anderen Wohnungskalender lieferten HTTP 400. Daher zeigen sie keine Tagespreise. Die gesonderte [Fünf-Nächte-Abfrage](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-20&guests=2) ergab Saphir 600 €, Rubin 460 €, Opal 375 €, Türkis 600 €, Topas 450 €, Bernstein und Smaragd jeweils 345 €. Live-Antworten können sich ändern.
- Test mit Origin `http://localhost:4321` sowie `https://www.nordsee-buesum-fewo.de` ergab bei GET auf beide Lesedienste und bei OPTIONS auf `/v1/contact` jeweils HTTP 403. Ohne Origin meldete Kontakt ebenfalls 403. Das [Kontakt-Backend](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/server/contact/service.py) hat zusätzlich zur Liste zulässiger Domains eine separate Laufzeitfreigabe. Keine reale Testnachricht. Für den Astro-Server ist kein direkter Browserzugriff auf die fremden Lesedienste erforderlich.

## Reproduzieren und betreiben

Nach `npm ci` im Projektordner unter Node 24.15 die Modultests ausführen. Am 12.12.2026 bestanden alle 31 Servertests. Im lokalen Aufruf der Astro-Handler mit öffentlicher Konfiguration lieferten Suche und Kalender für März 2027 HTTP 200 mit echten IONOS-Werten. Beide Simulationsrouten blieben mit HTTP 403 gesperrt. Der Browseraufruf auf der lokalen Vorschau bestätigte für A 48.340 Cent und für den 15.03.2027 fünf Mindestnächte im Prüfbestand. Die Tests simulieren Transportfehler und Anbieterantworten lokal. Sie versenden keine Nachrichten.

```powershell
node --import tsx --test tests/server*.test.ts
```

Für den kontrollierten Prüfbestand in der Vorschau folgende Werte setzen. Bei einer erneuten Prüfung mit tatsächlichem Klick auf die Simulation einen frischen Dateinamen wählen, damit vorherige Simulatorbuchungen keine Termine blockieren.

```dotenv
PUBLIC_STAGING=true
INVENTORY=fixture
FIXTURE_NOW=2026-12-09T12:00:00+01:00
SIMULATION_DB=.data/preview-run-01.sqlite
METRICS_DB=.data/metrics.sqlite
CONTACT_ENABLED=false
```

Die fixierte Fachzeit gilt nur für den lokalen Prüfbestand. Die Sicherheitsfrist der Angebots-Token läuft immer auf der echten Serveruhr. In der Standardvorschau gilt `INVENTORY=live`. Bei einem Netzausfall werden nur für vorhandene Aufzeichnungen ausdrücklich gekennzeichnete Testwerte geliefert. Fehlerhafte Preise, Währungen, nicht übereinstimmende Suchdaten oder Ratenlimits erzeugen kein Ausweichangebot. Beim abschließenden Nachprüfen bleibt die Datenquelle fest.

| Astro-Endpunkt | Eingabe | Verhalten |
|---|---|---|
| POST `/api/search` | `{trip}` | Preise nur für passende, verfügbare Wohnungen. Alter, Ermäßigungen und Extras bleiben bei Astro. Extern gehen Anreise, Abreise und belegte reguläre Plätze. |
| GET `/api/calendar` | `?apartment=saphir&month=2027-03` | Alle Tage desselben Monats. Abgelaufene Live-Kalender und unbestätigte Preisbasen werden verworfen. |
| POST `/api/quote` | `{trip,slug}` | Serverseitige Neuberechnung, Vorgangs-ID, Regelversion, zufälliger 256-Bit-Token mit 15 Minuten Laufzeit. |
| POST `/api/booking` | `{token,accepted:true}` | Ausschließlich Vorschau. Erneute Verfügbarkeits-, Frist- und Preisprüfung. Bei Änderung gilt nur der neue Token nach erneuter aktiver Zustimmung. |
| POST `/api/contact` | `{name,email,phone,message,website}` | Lokale Vorschau meldet ausdrücklich Simulation. Erst HTTP 200 mit `accepted:true` des Maildienstes gilt im Betrieb als Annahme. Kein automatischer Neuversand. |
| POST `/api/events` | `{session,action}` | Optionale Erfassung, nur UUID v4 und erlaubte Ereignisse. Eine Bestätigung kann kein Browser melden. |

Der [Datenvertrag](../src/lib/contract.ts) und [die Schnittstellentests](../tests/server-api.test.ts) enthalten ausführbare Beispiele. `PUBLIC_STAGING=false` bei Build und Laufzeit schaltet Testbestand, Angebot und Buchung ab. Außerhalb des lokalen Rechners ist `BOOKING_ORIGIN` mit der exakten HTTPS-Herkunft ohne abschließenden Schrägstrich erforderlich. Der Reverse Proxy muss die korrekte Herkunft und den Clientbezug sicherstellen. Keine Anfragetexte oder Kontaktinformationen protokollieren. Für den Produktivbetrieb Zugriffslimits am Proxy und die Budgetgrenzen von IONOS je Prozess abstimmen. Hinter einem zentralen Astro-Proxy teilen sich alle Gäste gegebenenfalls das IONOS-Kontaktlimit einer einzigen IP-Adresse. Das ist vor dem ersten realen Versand zu lösen.

**Kontakt aktivieren** erst nach freigegebenem Test des Absenders, Origin-Eintrag, Empfang, Datenschutzhinweisen und Zugang zum Postfach. Der Server akzeptiert für Live-Versand ausschließlich `CONTACT_URL=https://api.nordsee-buesum-fewo.de/v1/contact` mit `CONTACT_ENABLED=true`. Der API-Test nutzt eine lokale Gegenstelle und überprüft das Ausbleiben einer Erfolgsmeldung bei unerwarteten Antworten.

### Vermeidung von Doppelbuchungen

Die SQLite-Datei liegt außerhalb des veröffentlichten Webverzeichnisses auf persistentem, lokalem Speicher. Vor der simulierten Übergabe werden Auftrag und Sperre pro Wohnung und Nacht in einer einzigen Schreibtransaktion festgeschrieben. Ein Neustart, Doppelklick oder eine parallele Anfrage kann keine zweite Anlage für diese Nächte auslösen. Derselbe Token liest den vorhandenen Status. Nach unklarer Rückmeldung erfolgt nur das erneute Auslesen des unabhängigen Simulator-Datensatzes. Fehlende oder abweichende Antworten bleiben gesperrt. Der Zustand `simulated` setzt den Abgleich von Referenz, Wohnung, Kanal, Gruppe, Termin, Kosten, Anzahlungsbetrag und Sperren voraus. Der Zahlungszustand bleibt `unpaid`.

Die Sperre betrifft nur den lokalen Simulator. Mit `INVENTORY=fixture` melden Suche und Saphir-Kalender die belegten Übernachtungen im selben Prüfbestand. Die Prüfung umfasst alle Überschneidungen vom Anreisetag bis ausschließlich zum Abreisetag. Unklare Vorgänge erscheinen nur auf Anfrage. Bei `INVENTORY=live` bleibt der gelesene Bestand unverändert, auch bei automatischem Rückfall auf gekennzeichnete Testwerte. Anbieterbestände werden nie verändert. Für einen unabhängigen Testlauf eine eigene `SIMULATION_DB` verwenden.

**Gegenprobe nach Abschluss.** Mit frischer Prüfdatenbank Saphir für den 14.–17.12.2026 simulieren. Danach zeigt die identische Suche `occupied` ohne Preis. Das gilt auch bei geänderter Reisegruppe oder Verlängerung bis 18.12. Ein neues Angebot für die belegten Nächte wird mit HTTP 409 abgewiesen. Ein paralleles Angebot von vorher bleibt beim erneuten Prüfen gesperrt. Derselbe bereits erfolgreiche Token gibt weiterhin dieselbe Vorgangs-ID zurück. Der Kalender blockiert nur die Nächte 14., 15. und 16. Dezember. Rubin bleibt verfügbar.

Unbenutzte Angebote werden beim nächsten Ausstellen frühestens 24 Stunden nach Ablauf bereinigt. Abgeschlossene und unklare Simulationen behalten ihren Prüfverlauf bis zur kontrollierten Ablösung der Prüfdatenbank. Es gibt keine Namens-, Adress- oder Kartenfelder im Simulationsregister. Vor einem realen Eigenabschluss wären ein verifizierter Anbieteradapter einschließlich [Rücklesen](https://docs.smoobu.com/#get-booking), abgesicherte Betriebsprozesse für unklare Vorgänge, Adress- und Gastverwaltung, Zahlungs- und Rückabwicklungstests sowie eine getrennte Freigabe erforderlich.

### Datensparsame Erfolgsmessung

Erst die Zustimmung erzeugt eine zufällige Sitzungskennung. `session` legt eine Sitzung an. `search`, `available`, `select` und `checkout` erhöhen Zähler. Die Datenbank speichert nur den Hash der Sitzungskennung, Umgebung, Berliner Kalendertag und Zähler. Kontakt, Reiseziele, Preise und persönliche Ermäßigungsgründe gelangen nicht in diese Statistik. Das Konto für Testdaten bleibt vom Echtbetrieb getrennt. Es werden höchstens 30 Kalendertage beim jeweils nächsten Zugriff oder Bericht vorgehalten. Für eine kalendertägliche Bereinigung auch ohne Besuch den Bericht per lokalem Betriebsjob täglich ausführen.

```powershell
node --env-file-if-exists=.env --import tsx --input-type=module -e "import {Metrics} from './src/server/metrics.ts';const m=new Metrics(process.env.PUBLIC_STAGING!=='false');console.table(m.report());m.close()"
```

Nur ein vertrauenswürdiger Serverprozess kann [`Metrics.verifiedDirect`](../src/server/metrics.ts) nach tatsächlichem Anbieter-Rücklesen mit der bestätigten Smoobu-ID und dem geprüften Website-Kanal aufrufen. Die referenzierte Reservierung muss aktiv und direkt dem Kanal zugeordnet sein. Die Referenz wird gehasht, während des Auswertungsfensters eindeutig erfasst und nur einer bekannten Sitzung zugeordnet. Ein späterer automatischer Import darf ausschließlich neue Bestätigungen des Auswertungsfensters liefern.

Mangels aktivem Abgleich sind Buchungen und Klicks separat auszuweisen. Das Feld `conversion` bleibt leer. Erst nach geprüfter Zuordnung darf der Auswertungsprozess mit `report(true)` die Zahl unterschiedlicher auswertbarer Sitzungen mit mindestens einer bestätigten Direktbuchung durch die Zahl aller auswertbaren Sitzungen teilen. Bei fehlendem Nenner bleibt der Wert leer. In der Vorschau ist eine Quote ausgeschlossen.
