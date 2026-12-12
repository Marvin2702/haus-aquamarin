# Preise, Abnahme und Betrieb

Stand 12. Dezember 2026. **Kein Nachweis einer produktiven Direktbuchung.** Das neue Projekt enthält einen gesperrten Anbieteradapter. Ein vollständiger Abgleich mit den Kontoeinstellungen, einer realen Anbieterbestätigung und dem Zahlungseingang steht aus. Die Prüfungen unten trennen feste Testfälle und aktuelle Leseabfragen.

## Was kostet die Reise?

Der feste Prüfbestand verwendet die fachliche Uhr vom 09.12.2026. Die mitgelieferten Spuren vom 9. Dezember enthalten unter `Iris-Reise.zip` und `Iris-Ausweichtermin.zip` die Antworten auf die Verfügbarkeitsabfragen. Ein früherer GET-Abgleich vom 12. Dezember ist im Projekt dokumentiert. Die neue Gegenprobe weiter unten verwendet andere, zu diesem Zeitpunkt noch buchbare Termine. Die aufgezeichneten Antworten für A bis D liegen platzsparend in [fixtures.ts](../src/server/fixtures.ts). Der Prüflauf nutzt zwei Erwachsene, einen Hund und eigene Wäsche, sofern nicht anders angegeben.

| Reiseziel und Termin | Basis | Kurzreise | Hund | An Iris für den Aufenthalt | Kurabgabe separat | Soll / Ist gesamt |
|---|---:|---:|---:|---:|---:|---:|
| A · Saphir, 14.–17.12.26 | 330,00 | 85,00 | 46,00 | 461,00 | 22,40 | 483,40 / 483,40 € |
| A · Rubin, 14.–17.12.26 | 276,00 | 85,00 | 46,00 | 407,00 | 22,40 | 429,40 / 429,40 € |
| B · Smaragd, 14.–18.12.26 | 220,00 | 85,00 | 46,00 | 351,00 | 28,00 | 379,00 / 379,00 € |
| B · Smaragd, 14.–19.12.26 | 275,00 | 0,00 | 46,00 | 321,00 | 33,60 | 354,60 / 354,60 € |
| C · Saphir, 15.–20.03.27, ohne Hund | 600,00 | 0,00 | 0,00 | 600,00 | offen | 600,00 / 600,00 € zuzüglich Abgabe |
| D · Türkis, 27.–30.12.26 | 360,00 | 85,00 | 46,00 | 491,00 | 32,00 | 523,00 / 523,00 € |

Saphir kostet bei vier Nächten mit Hund 599,00 €, bei fünf Nächten 629,60 €. Für Smaragd spart die Verlängerung 24,40 €. Der berechnete Preisvorteil gilt nur für diese beiden konkret abgefragten Aufenthalte.

### Welche Stelle liefert welchen Betrag?

**Hausregel HA-2026-12-12.2, Stand 12.12.2026.** [policy.ts](../src/lib/policy.ts) speist die Berechnung, die FAQ, die Bedingungen, die Preisübersicht und die Texte der Bestätigung in vier Sprachen. `approved` betrifft die fachliche Hausregel. Ein Kontoabgleich, die Vereinbarung mit dem Gast und die technische Freigabe bleiben getrennt. Nur der Server darf ein verbindliches Angebot erstellen. Eine Regeländerung erfordert eine neue Version, einen neuen Build und einen erneuten Abgleich. Vorhandene Buchungen behalten ihren vereinbarten Stand.

| Position | Zuständig und Einheit | Prüfung |
|---|---|---|
| Verfügbarkeit, Aufenthaltsgrundpreis, Belegungsaufschlag | Smoobu über [Hausdienst](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-02-15&departure=2027-02-20&guests=2), `baseCents` für die gesamte Reise | Termin, Plätze, Wohnungskennung, Status, positiver EUR-Centwert. Belegung nie separat aufschlagen. Tageskalender ausschließlich zur Orientierung. |
| Erwachsene und Kinder | Hausdienst erhält alle Personen ab 3 Jahren zusammen. Mindestens eine Person ab 18. Kleinkinder von 0 bis 2 separat im Reiseobjekt | Reguläre Kapazitäten je Wohnung in [contract.ts](../src/lib/contract.ts). Laut Betreiberangabe keine feste Hausobergrenze für Hunde oder Kleinkinder. Die Eingabe akzeptiert technisch bis zu drei Ziffern. Tatsächliche Schlafplätze mit Iris abstimmen. |
| Kurzreise | Hausregel, 85 € einmalig bei 1 bis 4 Nächten, danach 0 € | Server berechnet automatisch, keine abwählbare Option. |
| Hunde | Hausregel, 46 € erster Hund, 23 € je weiterer Hund pro Aufenthalt | Bei zwei Hunden 69 €, bei drei 92 €. |
| Bettwäsche und Handtücher | Hausregel, 12 € je gewähltem Wäschepaket, 9 € je Handtuchpaket | Eigene Wäsche kostet 0 €. |
| Babybett und Hochstuhl | Hausregel, je 5 € pro Aufenthalt bei Auswahl | Keine automatische Zusage der Verfügbarkeit. |
| Endreinigung | Im Modell kein separater Aufschlag vorgesehen | Der Hausdienst schlüsselt den Grundpreis nicht auf. Die Abdeckung je Wohnung und Aufenthaltslänge im Smoobu-Konto prüfen. Keine zusätzliche Gebühr erfinden. |
| Kurabgabe | Gemeinde Büsum, eigene Berechnung je Person und Kalendertag | Getrennt vom Aufenthalt. Nicht als Zahlung für die Unterkunft oder als Stornobasis ansetzen. |
| Anzahlung, Restzahlung und Storno | [Preisberechnung](../src/server/pricing.ts) aus dem Aufenthalt in Cent | Anzahlung plus Restbetrag ergeben den Aufenthalt. Keine Doppelzählung als Zuschlag. |

Die ursprünglichen Angaben zu [Hausregeln](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/booking-policy.mjs), [Extras](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/extras.mjs) und [Zeitgrenze](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/lib/booking-window.mjs) sind Referenzen. Die Vortagsgrenze umfasst exakt 16 Uhr Berliner Zeit. Spätere Anfragen persönlich klären.

**Kontrollschritt für Iris.** Vor dem Freischalten und nach jeder Änderung in Smoobu den Direktabschluss sperren, alle sieben Wohnungen mit und ohne Extras prüfen und den Stand dokumentieren. Im Konto klären, was im Grundpreis steckt. Die Prüfroutine `matchesBreakdown` gleicht in den Tests die normalisierten Centpositionen einschließlich der separat erhobenen Kurabgabe ab. Für das tatsächliche Rücklesen verwendet [smoobu.ts](../src/server/smoobu.ts) einen eigenen Abgleich der Unterkunftspositionen ohne Kurabgabe. Eine fehlende oder doppelte Zeile, ein geänderter Betrag oder eine unbekannte Position führen zum Fehlschlag. Bei offener Kurabgabe sperrt [direct.ts](../src/server/direct.ts) bereits das Angebot. Aus einem einzigen Summenfeld lässt sich eine unbemerkt einbezogene Pauschale nicht erkennen. Diese Prüfung ersetzt keinen Kontoabgleich. Historisch fehlten bei Saphir im Fremdformular 85 € Pflichtzuschlag. Die dort angezeigten 376 € waren unvollständig.

### Überweisung und Stornierung

**Zahlung.** Nach [§ 4 der veröffentlichten Hausbedingungen](https://www.nordsee-buesum-fewo.de/ueber-mich#AGBundBuchungsbedingungen) sind 50 € innerhalb von sieben Tagen nach Bestätigung anzuzahlen. Der Rest ist spätestens 30 Tage vor Anreise fällig. Kommt diese Frist zuerst, ist der gesamte Aufenthalt bis dahin zu überweisen. Bei höchstens 30 Tagen Vorlauf ist er sofort fällig. Der Plan setzt im Angebot eine Bestätigung am aktuellen Berliner Kalendertag voraus. Der Zahlungseingang muss separat belegt werden. Eine Meldung über die Reservierung belegt keinen Zahlungseingang.

**Storno für neue Angebote.** Marvin hat am 12.12.2026 die Staffel aus [Iris’ Entwurf](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/legal/agb.md) und die Bemessungsgrundlage verbindlich vorgegeben. Bis einschließlich 30 Tage vor Anreise kostenfrei, ab 29 Tagen und bei Nichtanreise 90 % des Aufenthalts einschließlich Kurzreisezuschlag, Hund und sämtlicher Extras, ohne Kurabgabe. Auf volle Cent gerundet, vor Anrechnung einer Ersatzvermietung. Die alte Website nennt für Tag 29 bis 15 noch 50 %. Vor dem Wechsel alle Vertragsunterlagen angleichen. Keine rückwirkende Änderung bestehender Verträge. Die fachliche Festlegung ersetzt keine rechtliche Prüfung.

Am Testtag 09.12.2026 beträgt das Storno für A 414,90 € (Saphir) bzw. 366,30 € (Rubin), für D 441,90 € (Türkis). Das alte Beispiel 245,50 € für Türkis ist überholt.

### Kurabgabe in Büsum

Grundlage sind die [am 07.11.2025 ausgefertigte Satzung im Ortsrecht der Gemeinde](https://www.amt-buesum-wesselburen.de/angehoerige-gemeinden/buesum/ortsrecht/) (§§ 3–6 und 13), die [Tarifübersicht](https://www.buesum.de/urlaub-planen/buesumer-gaestekarte) und der [Gästekartenshop](https://tagesgaestekarte.buesum.de/Tagesgaestekarte-Erwachsene/TGK2026.W). Der Shop benennt die Hauptsaison bis 07.01.2027. Die Satzung trat am 01.01.2026 in Kraft. Jeder Aufenthaltstag zählt einschließlich An- und Abreise, auch beim Tarifwechsel. Fällig bei Ankunft, spätestens am Folgetag an die Vermieterin gegen die Gästekarte zu zahlen.

| Zeitraum laut Satzung | Pro Tag ab 16 | Ermäßigt |
|---|---:|---:|
| 01.–07.01., 01.04.–31.10. und 25.–31.12. | 4,00 € | 2,80 € |
| 08.01.–31.03. und 01.11.–24.12. | 2,80 € | 2,00 € |
| Grenze je Person und Kalenderjahr | 112,00 € | 78,40 € |

Kinder unter 16 sind befreit. Ansonsten nur die Zahl der für den gesamten Zeitraum ermäßigten oder befreiten Gäste mit Nachweis angeben. Der Rechner kennt ausschließlich diese Reise. Vorzahlungen aus weiteren Aufenthalten im Jahr, Jahreskarten, tageweise Befreiungen und Alterswechsel mit Iris klären. Keine Gesundheitsdaten eingeben.

**Prüfung für 2027 am 12.12.2026.** Die Neufassung stand am [10. Dezember unter TOP 16](https://www.amt-buesum-wesselburen.de/allris/to010_r.asp?SILFDNR=2979&TOLFDNR=20922#beschluss) auf der Tagesordnung. Die [Vorlage VO/2026/01/843](https://www.amt-buesum-wesselburen.de/allris/vo020_r.asp?VOLFDNR=6625) sieht ab 01.01.2027 dieselben Sätze und Grenzen vor. [Sammeldokument, Anlage §§ 3–6 und 13](https://www.amt-buesum-wesselburen.de/allris/do027.asp?DOLFDNR=204224&options=64&typ=130). Ein Beschlussergebnis war dort beim Abruf nicht ausgewiesen. Unter den [amtlichen Bekanntmachungen](https://www.amt-buesum-wesselburen.de/angehoerige-gemeinden/buesum/amtliche-bekanntmachungen/) war als jüngster Eintrag der 08.12.2026 gelistet. Die Vorlage allein belegt keine Verkündung. Der geprüfte Horizont ist keine Aussage über ein Außerkrafttreten der bisherigen Satzung.

Deshalb bleiben `tax` und `total` bei mindestens einem Reisetag ab 08.01.2027 offen, auch wenn nur die Abreise betroffen ist. Kein verbindlicher Abschluss bei fehlendem Pflichtbetrag. Nach dem Entwurf ergäben sich für 15.–20.03.2027 mit zwei Erwachsenen ohne Ermäßigung und ohne Vorzahlungen im Jahr sechs Tage × zwei × 2,80 € = 33,60 €. Diesen Betrag nicht als bestätigten Tarif verwenden. Bei Veröffentlichung die ausgefertigte Fassung einschließlich Geltungsbeginn und Übergang prüfen. Nur dann den Tarifstand in [policy.ts](../src/lib/policy.ts) mit neuer Version ergänzen und Saison-, Jahreswechsel-, Abgaben- und Browserprüfungen wiederholen. Die Tarife von Büsumer Deichhausen betreffen eine andere Gemeinde.

### Gegenprobe mit aktuellen Beständen

[Anonymisierter Prüfbericht vom 12.12.2026, 18:58 Uhr MEZ](pruefung/preise-2026-12-12T17-58-19.494Z.json) · [Prüfskript](../scripts/preisabgleich.mjs). Zwölf öffentliche GET-Anfragen an den Hausdienst, 15 Varianten mit je sieben Wohnungen. 71 verfügbare Fälle stimmten mit der lokalen Angebotsberechnung auf derselben Antwort überein. 27 enthielten einen Gesamtpreis und 44 eine offene Abgabe. Die übrigen 34 Fälle waren durch Mindestaufenthalt oder Platzbedarf ausgeschlossen. Nur der Grundpreis und der Status stammen aus der Abfrage. Keine externe Buchung, Bestätigung oder Zahlung.

Für [15.–20.12.2026](https://api.nordsee-buesum-fewo.de/availability?arrival=2026-12-15&departure=2026-12-20&guests=2) waren bei zwei Erwachsenen alle sieben Wohnungen frei. Die folgende Übersicht gilt für einen Hund, eigene Wäsche, keine Ermäßigung und keine früheren Zahlungen der Jahresabgabe. Fünf Nächte ergeben keinen Kurzreisezuschlag. Beträge in Euro.

| Wohnung | Hausdienst | Hund | Aufenthalt | Abgabe | Summe | Storno am Prüftag |
|---|---:|---:|---:|---:|---:|---:|
| Saphir | 550,00 | 46,00 | 596,00 | 33,60 | 629,60 | 536,40 |
| Rubin | 461,00 | 46,00 | 507,00 | 33,60 | 540,60 | 456,30 |
| Opal | 375,00 | 46,00 | 421,00 | 33,60 | 454,60 | 378,90 |
| Türkis | 600,00 | 46,00 | 646,00 | 33,60 | 679,60 | 581,40 |
| Topas | 450,00 | 46,00 | 496,00 | 33,60 | 529,60 | 446,40 |
| Bernstein | 345,00 | 46,00 | 391,00 | 33,60 | 424,60 | 351,90 |
| Smaragd | 295,00 | 46,00 | 341,00 | 33,60 | 374,60 | 306,90 |

Ab [18. Januar](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-01-18&departure=2027-01-23&guests=2) und [15. Februar 2027](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-02-15&departure=2027-02-20&guests=2) ergaben fünf Nächte ebenfalls je sieben Treffer. Vor Abgabe ergeben sich für Saphir 18.–23.01. mit zwei Hunden 600 + 69 = 669 € und für Rubin 18.–21.01. mit einem Hund 276 + 85 + 46 = 407 €. [Die unabhängige Prüfung der Smoobu-Buchungsmaschine](Smoobu.md) zeigt Abweichungen für diese Reisen. Ein weiterer Test umfasst zwei Erwachsene, ein Kind, ein Kleinkind, drei Hunde, Wäsche, Handtücher, Babybett und Hochstuhl. Der Hausdienst erhält nur drei reguläre Plätze und die Daten.

Zur Wiederholung bis zu drei zukünftige Anreisetage angeben. Ohne `--save` schreibt das Skript keine Datei. Es verwendet weder Kundendaten noch Zugangsschlüssel. Der Zeitstempel im Dateinamen ist UTC. Bei Bestandsänderungen können die Zahlen abweichen.

```powershell
node --import tsx scripts/preisabgleich.mjs --save 2027-01-18 2027-02-15
```

## Was wurde extern geprüft?

Die aktuelle Saphir-Antwort enthält teilweise nur die Kennzeichnung dailyBase statt einer expliziten Bezugsbelegung. Der Server akzeptiert diese ältere Variante nur für Saphir in EUR. [Die geprüfte Zweierbelegung](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/calendar-bases.mjs) und die Summe von fünf Tagespreisen passen zum unabhängig abgefragten Aufenthaltsgrundpreis von 600 €. Ein anderes Preisformat, eine abweichende Belegung oder ein abgelaufener Datensatz wird verworfen. Ein zusätzlicher Vertragstest sichert beide Varianten ab.

- Das [Smoobu-Handbuch](https://support.smoobu.com/hc/de/articles/360010836700-Wie-baue-ich-das-Buchungssystem-in-meine-Webseite-ein) erläutert den Einbau aus dem eigenen Konto und den wohnungsbezogenen Parameter `apartmentId`. Ein vollständiger Kontonachweis für Datumsangaben, alle Altersgruppen, Hunde, Extras und zwingende Zuschläge aller sieben Wohnungen fehlt. Die dokumentierte Preisabweichung reicht aus, um die fremde Buchungsmaschine nicht freizugeben. Keine zusätzlichen URL-Parameter geraten. Als Referenz dienen die [Smoobu-Lese-API](https://docs.smoobu.com/#smoobu-availability) und [Iris’ Pilot](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/server/booking/service.mjs).
- Früherer Projektstand vom 12.12.2026, serverseitiger GET ohne Origin. [Drei Nächte ab 15.03.2027](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-18&guests=2) ergaben siebenmal `restriction`. Erst der [Saphir-Kalender](https://api.nordsee-buesum-fewo.de/calendar?apartment=saphir&month=2027-03) bestätigte für diese Wohnung 120 € pro Nacht bei zwei Gästen und mindestens fünf Nächte. Alle sechs anderen Wohnungskalender lieferten HTTP 400. Daher zeigen sie keine Tagespreise. Die gesonderte [Fünf-Nächte-Abfrage](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-03-15&departure=2027-03-20&guests=2) ergab Saphir 600 €, Rubin 460 €, Opal 375 €, Türkis 600 €, Topas 450 €, Bernstein und Smaragd jeweils 345 €. Neuere Antworten enthalten teilweise bereits `minimum_stay` und `minimumNights`. Der Server prüft auch dieses Format.
- Der im Projekt dokumentierte Test mit Origin `http://localhost:4321` sowie `https://www.nordsee-buesum-fewo.de` ergab bei GET auf beide Lesedienste und bei OPTIONS auf `/v1/contact` jeweils HTTP 403. Ohne Origin meldete Kontakt ebenfalls 403. Das [Kontakt-Backend](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/server/contact/service.py) hat zusätzlich zur Liste zulässiger Domains eine separate Laufzeitfreigabe. Keine reale Testnachricht. Für den Astro-Server ist kein direkter Browserzugriff auf die fremden Lesedienste erforderlich.

## Reproduzieren und betreiben

Nach `npm ci` im Projektordner unter Node 24.15 die Modultests ausführen. Am 12.12.2026 bestanden die zwölf isolierten Preisprüfungen einschließlich der neuen Hausregel, der vier Sprachfassungen und der Angebotsgegenprobe je Wohnung. Bei der früheren Projektprüfung der Astro-Handler mit öffentlicher Konfiguration lieferten Suche und Kalender für März 2027 HTTP 200 mit echten IONOS-Werten. Beide Simulationsrouten blieben mit HTTP 403 gesperrt. Der damalige Browseraufruf auf der lokalen Vorschau bestätigte für A 48.340 Cent und für den 15.03.2027 fünf Mindestnächte im Prüfbestand. Der feste Siebener-Test prüft außerdem die Übergabepositionen für den Adapter und je Wohnung die Beträge der lokal erzeugten Bestätigung in vier Sprachen. Die Tests simulieren Transportfehler und Anbieterantworten lokal. Sie versenden keine Nachrichten.

```powershell
node --import tsx --test tests/server-pricing.test.ts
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
| POST `/api/direct` | `{action,data}` | Nur bei gesonderter Konfiguration. Unvollständige Preise sind für den Direktabschluss gesperrt. [Anbieterabgleich](Smoobu.md). |
| POST `/api/contact` | `{name,email,phone,message,website}` | Lokale Vorschau meldet ausdrücklich Simulation. Erst HTTP 200 mit `accepted:true` des Maildienstes gilt im Betrieb als Annahme. Kein automatischer Neuversand. |
| POST `/api/events` | `{session,action}` | Optionale Erfassung, nur UUID v4 und erlaubte Ereignisse. Eine Bestätigung kann kein Browser melden. |

Der [Datenvertrag](../src/lib/contract.ts) und [die Schnittstellentests](../tests/server-api.test.ts) enthalten ausführbare Beispiele. `PUBLIC_STAGING=false` bei Build und Laufzeit deaktiviert den Testbestand und beide Simulationsrouten. Der Anbieterweg benötigt eigene Freigaben. Außerhalb des lokalen Rechners ist `BOOKING_ORIGIN` mit der exakten HTTPS-Herkunft ohne abschließenden Schrägstrich erforderlich. Der Reverse Proxy muss die korrekte Herkunft und den Clientbezug sicherstellen. Keine Anfragetexte oder Kontaktinformationen protokollieren. Für den Produktivbetrieb Zugriffslimits am Proxy und die Budgetgrenzen von IONOS je Prozess abstimmen. Hinter einem zentralen Astro-Proxy teilen sich alle Gäste gegebenenfalls das IONOS-Kontaktlimit einer einzigen IP-Adresse. Das ist vor dem ersten realen Versand zu lösen.

**Kontakt aktivieren** erst nach freigegebenem Test des Absenders, Origin-Eintrag, Empfang, Datenschutzhinweisen und Zugang zum Postfach. Der Server akzeptiert für Live-Versand ausschließlich `CONTACT_URL=https://api.nordsee-buesum-fewo.de/v1/contact` mit `CONTACT_ENABLED=true`. Der API-Test nutzt eine lokale Gegenstelle und überprüft das Ausbleiben einer Erfolgsmeldung bei unerwarteten Antworten.

### Vermeidung von Doppelbuchungen

Die SQLite-Datei liegt außerhalb des veröffentlichten Webverzeichnisses auf persistentem, lokalem Speicher. Vor der simulierten Übergabe werden Auftrag und Sperre pro Wohnung und Nacht in einer einzigen Schreibtransaktion festgeschrieben. Ein Neustart, Doppelklick oder eine parallele Anfrage kann keine zweite Anlage für diese Nächte auslösen. Derselbe Token liest den vorhandenen Status. Nach unklarer Rückmeldung erfolgt nur das erneute Auslesen des unabhängigen Simulator-Datensatzes. Fehlende oder abweichende Antworten bleiben gesperrt. Der Zustand `simulated` setzt den Abgleich von Referenz, Wohnung, Kanal, Gruppe, Termin, Kosten, Anzahlungsbetrag und Sperren voraus. Der Zahlungszustand bleibt `unpaid`.

Diese Sperre betrifft nur den lokalen Simulator. Die Regeln des produktiven Adapters sind in [Smoobu.md](Smoobu.md) beschrieben. Mit `INVENTORY=fixture` melden Suche und Saphir-Kalender die belegten Übernachtungen im selben Prüfbestand. Die Prüfung umfasst alle Überschneidungen vom Anreisetag bis ausschließlich zum Abreisetag. Unklare Vorgänge erscheinen nur auf Anfrage. Bei `INVENTORY=live` bleibt der gelesene Bestand unverändert, auch bei automatischem Rückfall auf gekennzeichnete Testwerte. Simulationen verändern keine Anbieterbestände. Für einen unabhängigen Testlauf eine eigene `SIMULATION_DB` verwenden.

**Gegenprobe nach Abschluss.** Mit frischer Prüfdatenbank Saphir für den 14.–17.12.2026 simulieren. Danach zeigt die identische Suche `occupied` ohne Preis. Das gilt auch bei geänderter Reisegruppe oder Verlängerung bis 18.12. Ein neues Angebot für die belegten Nächte wird mit HTTP 409 abgewiesen. Ein paralleles Angebot von vorher bleibt beim erneuten Prüfen gesperrt. Derselbe bereits erfolgreiche Token gibt weiterhin dieselbe Vorgangs-ID zurück. Der Kalender blockiert nur die Nächte 14., 15. und 16. Dezember. Rubin bleibt verfügbar.

Unbenutzte Angebote werden beim nächsten Ausstellen frühestens 24 Stunden nach Ablauf bereinigt. Abgeschlossene und unklare Simulationen behalten ihren Prüfverlauf bis zur kontrollierten Ablösung der Prüfdatenbank. Es gibt keine Namens-, Adress- oder Kartenfelder im Simulationsregister. Vor einem realen Eigenabschluss sind der neue Adapter und das [Rücklesen](https://docs.smoobu.com/#get-booking) im freigegebenen Konto zu verifizieren. Abläufe für unklare Vorgänge, Zahlungs- und Rückabwicklungstests sowie eine getrennte Freigabe bleiben erforderlich.

### Datensparsame Erfolgsmessung

Erst die Zustimmung erzeugt eine zufällige Sitzungskennung. `session` legt eine Sitzung an. `search`, `available`, `select` und `checkout` erhöhen Zähler. Die Datenbank speichert nur den Hash der Sitzungskennung, Umgebung, Berliner Kalendertag und Zähler. Kontakt, Reiseziele, Preise und persönliche Ermäßigungsgründe gelangen nicht in diese Statistik. Das Konto für Testdaten bleibt vom Echtbetrieb getrennt. Es werden höchstens 30 Kalendertage beim jeweils nächsten Zugriff oder Bericht vorgehalten. Für eine kalendertägliche Bereinigung auch ohne Besuch den Bericht per lokalem Betriebsjob täglich ausführen.

```powershell
node --env-file-if-exists=.env --import tsx --input-type=module -e "import {Metrics} from './src/server/metrics.ts';const m=new Metrics(process.env.PUBLIC_STAGING!=='false');console.table(m.report());m.close()"
```

Nur ein vertrauenswürdiger Serverprozess kann [`Metrics.verifiedDirect`](../src/server/metrics.ts) nach tatsächlichem Anbieter-Rücklesen mit der bestätigten Smoobu-ID und dem geprüften Website-Kanal aufrufen. Die referenzierte Reservierung muss aktiv und direkt dem Kanal zugeordnet sein. Die Referenz wird gehasht, während des Auswertungsfensters eindeutig erfasst und nur einer bekannten Sitzung zugeordnet. Ein späterer automatischer Import darf ausschließlich neue Bestätigungen des Auswertungsfensters liefern.

Mangels aktivem Abgleich sind Buchungen und Klicks separat auszuweisen. Das Feld `conversion` bleibt leer. Erst nach geprüfter Zuordnung darf der Auswertungsprozess mit `report(true)` die Zahl unterschiedlicher auswertbarer Sitzungen mit mindestens einer bestätigten Direktbuchung durch die Zahl aller auswertbaren Sitzungen teilen. Bei fehlendem Nenner bleibt der Wert leer. In der Vorschau ist eine Quote ausgeschlossen.
