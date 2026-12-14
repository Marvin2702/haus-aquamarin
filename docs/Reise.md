# Reiseführer und „Meine Reise“

Stand 12. Dezember 2026. Über **Büsum entdecken** im Menü oder auf der [Reiseführer-Seite](../src/components/TravelGuide.astro) kannst du zwischen Karte, Liste und deiner Reise wechseln. Die drei Ansichten gibt es auf Deutsch, Englisch, Niederländisch und Dänisch.

## Für Iris

- Wähle zum Beispiel **Mit Hund**. Am Hundestrand Nord steht die geschätzte Gehzeit ab Haus Aquamarin. Unter dem Tipp findest du eine passende Wohnung. Die Suche prüft den Zeitraum erst auf der Wohnungsseite. Ein Wohnungstipp sagt keine Verfügbarkeit zu.
- Wische in der Themenleiste oder nutze die Pfeile, um weitere Kategorien zu sehen. Mit zwei Fingern kannst du die Karte vergrößern. Wische über den Text eines Ausflugs oder wähle den nächsten Pfeil, um zum nächsten Ziel zu wechseln.
- Wähle eine Zahl auf der Karte, um alle Ziele an diesem Punkt zu sehen. Mit **Übersicht** siehst du die ganze Auswahl, mit **Büsum** den Ortskern. Über **Liste** kannst du jedes Ziel direkt auf der Karte öffnen. Anbieterlinks öffnen eine neue Seite.
- **Merken** legt das Ziel in **Meine Reise** ab. Dort siehst du auch die ausgewählten Reisedaten, Gäste, Hunde und Extras. Die Daten bleiben im selben Browser-Tab, auch nach einem Sprachwechsel. Über **Entfernen** löschst du einen Tipp. Die Merkliste löst keine Buchung oder Anfrage aus.
- **Wege ab Haus** führt zu 16 Gehwegen und sechs Fahrtstrecken. Eine Karte mit Maßstab dient zur Orientierung. Für Touren und Schiffe gilt der bestätigte Treffpunkt des Anbieters. Prüfe Termine beim jeweiligen Veranstalter.

## Gehzeiten auf der Anreiseseite

Auf der [Anreiseseite](https://marvin2702.github.io/haus-aquamarin/anreise/#wege) schaltet die Zeitwahl zwischen drei Gruppen um. Jedes Ziel erscheint genau einmal. Bis 15 Minuten sind es elf Ziele, von 16 bis 30 Minuten drei und von 31 bis 60 Minuten zwei. Die sechs Autofahrten bleiben separat. Die Angaben sind Richtwerte von Iris. Die App berechnet keine Wegzeiten aus Luftlinien.

Die Karte verwendet dieselbe lokale Projektion wie der Reiseführer. Nummern in der Karte und in der Liste gehören zusammen. Kurze Linien führen bei dicht benachbarten Punkten zur Position des Ziels. Über „Fußweg“ öffnet der Gast eine externe Wegbeschreibung in Google Maps mit der festen Hausadresse als Start. Es gibt keine Standortabfrage. Ohne JavaScript bleiben die drei Listen mit direkten Links nutzbar.

Die [Standorte](../src/data/walking.ts) sind über Bezeichner mit den [Entfernungen](../src/data/travel.ts) verknüpft. Deich, Hundestrand, Adventure Golf und Wassersportschule verwenden die Punkte des Reiseführers. Die Lagune wird auf der Anreiseseite am Zugang markiert. Der [Kletterspielplatz auf der Watt’n Insel](https://www.buesum.de/buesum-erleben/strand/sandstrand) trägt eine beschreibende Bezeichnung, da der Eigenname aus der Entfernungsliste nicht bestätigt werden konnte. Für die Orientierung ist der in OpenStreetMap erfasste saisonale Kletterbereich gewählt.

Ortsabgleich vom 14. Dezember 2026 mit [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0.

| Gruppe | Referenzen |
|---|---|
| Bis 15 Min. | [Bäckerwagen](https://www.openstreetmap.org/node/7961097095), [Deichperle](https://www.openstreetmap.org/node/6037249481), [Lagune](https://www.openstreetmap.org/node/4233105332), [360 Grad Bar](https://www.openstreetmap.org/node/9196805070), [EDEKA Nordseestraße](https://www.openstreetmap.org/way/169474257), [Kletterspielplatz](https://www.openstreetmap.org/node/7961075849), [Kurpark](https://www.openstreetmap.org/way/31615279) |
| 16–30 Min. | [Gesundheitszentrum](https://www.openstreetmap.org/way/30403721), [Alleestraße](https://www.openstreetmap.org/way/166367444), [Bahnhof](https://www.openstreetmap.org/node/4056125556) |
| 31–60 Min. | [EDEKA Heider Straße](https://www.openstreetmap.org/way/142379211), [Flugplatz, Besucherseite](https://www.openstreetmap.org/node/7235489720) |

## Redaktion und Pflege

Die 24 Themen in [Marvins bisheriger Auswahl](https://github.com/Marvin2702/Borck/blob/1a84d1e605ce0b51ec0dc79555c663109cfd3980/src/data/experiences.ts) und der Hundestrand Nord ergeben 25 Ausflugsideen. Mehrere Aktivitäten teilen sich denselben Ort. Redaktion, Interaktion und Kartendarstellung sind neu geschrieben. Die sechs Artikel, alten Sprungmarken und Wohnungsbilder aus der bestehenden Anwendung bleiben erhalten.

Texte, Themen, Quellenlinks und Ausflugskoordinaten liegen in [travel.ts](../src/data/travel.ts). Die Reihenfolge in `t(...)` ist Deutsch, Englisch, Niederländisch, Dänisch. Ändere die dauerhafte `id` eines Ziels nur, wenn der Tipp entfällt. Werte für Gehwege und Autofahrten stammen aus [Iris’ Entfernungen](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/distances.mjs). Die sechs bereits vorhandenen Wege werden aus [info.ts](../src/data/info.ts) wiederverwendet. Alle Zeiten sind Näherungen. Die 400 m zur Lagune bezeichnen den Zugang. Für Ziele ohne geprüften Gehweg wird die Luftlinie ab dem Haus auf 100 m gerundet. Bei Schiffsreisen bezieht sich die Angabe auf den Abfahrtshafen.

Am 12. Dezember wurden die Quellenlinks der Ausflugstipps einzeln per öffentlichem GET geprüft. Beispiele für die Korrekturen und die Auswahl der Orientierungspunkte sind nachstehend verlinkt.

| Thema | Grundlage |
| --- | --- |
| Perlebucht, Aufgang 14 und Hundestrand | [Familienlagune](https://www.buesum.de/buesum-erleben/poi/familienlagune-perlebucht), [Hundezonenschild Nord](https://www.buesum.de/buesum-erleben/poi/hundekotbeutelstation-hundezonenschild-nord), [örtliche Regeln](https://www.buesum.de/urlaub-planen/urlaub-mit-hund), [Strandkörbe](https://www.buesum.de/buesum-erleben/strand/strandkoerbe) und [Schlafstrandkorb](https://www.buesum.de/buesum-erleben/strand/schlafstrandkorb). |
| Watt und Ausflugsfahrten | Der frühere Link zur einzelnen Wattführung lieferte HTTP 404. Heute führen [Wattführungen](https://www.buesum.de/buesum-erleben/wattenmeer/wattfuehrungen) und die [Schutzstation](https://www.schutzstation-wattenmeer.de/unsere-stationen/buesum/veranstaltungen-watt-erleben/) zu den jeweiligen Terminen. Keine pauschale Zusage zur Barrierefreiheit. Den Leuchtturm nennen [Büsum Tourismus](https://www.buesum.de/buesum-erleben/poi/treffpunkt-wattwanderung-schutzstation-wattenmeer) und die Veranstaltungen als üblichen Treffpunkt. Die [Reederei](https://www.adler-eils.de/reiseinformationen/anreise-und-parken.html) unterscheidet den Anleger für Helgoland und die Ausflugsschiffe. |
| Aktivitäten in Büsum | [Wassersport](https://www.wassersport-buesum.de/), [Adventuregolf](https://www.adventuregolf-buesum.de/), [Meerzeit](https://www.buesum.de/meerzeit), [Museum am Meer](https://www.buesum.de/buesum-erleben/poi/museum-am-meer), [Phänomania](https://www.buesum.de/buesum-erleben/poi/phaenomania-buesum) und [Nordseering](https://www.buesum.de/buesum-erleben/poi/nordseering). Die Kartbahn liegt am Segeltörn. |
| Region | [Kronenloch](https://www.echt-dithmarschen.de/typisch/poi/beobachtungshuette-am-kronenloch-meldorfer-hafen) zeigt die Beobachtungshütte, [KOHLosseum](https://www.kohlosseum.de/), [Seehundstation](https://www.seehundstation-friedrichskoog.de/) und [Landesmuseum](https://www.landesmuseum-dithmarschen.de/) die jeweiligen Einrichtungen. |

## Technik, Datenschutz und Kartendaten

- [TravelGuide.astro](../src/components/TravelGuide.astro) rendert alle Zieltexte. Die [Interaktion](../src/lib/travel.ts) ergänzt Tabs, Filter, lokale Merkliste und Reiseanzeige. Die [Karte](../src/lib/travelMap.ts) unterstützt Tastatur, Maus und Touch. Überlappende Ziele bleiben in einem Auswahldialog erreichbar. Ohne JavaScript stehen die Liste und alle sechs Artikel zur Verfügung.
- Reisedaten werden aus dem bestehenden Schlüssel `aq:trip` beziehungsweise `aq:share:trip` gelesen. Nur die Ausflugskennungen werden auf Wunsch unter `aq:travel` beziehungsweise `aq:share:travel` abgelegt. Ohne Sitzungsspeicher funktioniert die Merkliste bis zum Seitenwechsel mit einem sichtbaren Hinweis. Es gibt keine Serverübermittlung der Merkliste und keinen Standortabruf. Ein Sprunganker wie `#karte-hundestrand` bezeichnet einen öffentlichen Ort.
- [Geometrie](../src/data/travelMap.ts) separat unter [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Auszug via [Overpass](https://overpass-api.de/) mit Datenstand 12.12.2026 um 17.49 und 17.50 UTC. Die Schaltfläche **Kartendaten ↓ JSON** exportiert diesen vereinfachten Datensatz mit Lizenz, Ursprung und Projektionsfaktoren. Die Kartenansicht lädt keine fremden Kacheln, kein externes Skript und keine Online-Kartenbibliothek. Die Verweise auf Lizenz und Anbieter werden erst beim Anklicken aufgerufen.
- Der Datensatz verwendet SVG-Pfade in Metern östlich und südlich des Hauspunkts 54,1376163° N, 8,8448759° E. Ein Längengrad entspricht hier näherungsweise 65 150 Metern, ein Breitengrad 111 195 Metern. Die Küstenlinie folgt `natural=coastline` im Ausschnitt 53,96–54,24° N und 8,74–9,12° E. Regionale Straßen sind aus `primary`, `secondary` und `tertiary` abgeleitet. Im Ortsbereich kommen Wohnstraßen, Fußwege, Park- und Wasserflächen sowie Gleise hinzu. Die Linien sind für eine schematische Übersicht vereinfacht. Die Karte enthält weder eine Routenberechnung noch aktuelle Sperrungen oder Tideinformationen.

## Lokaler Pages-Export mit Anfragen

Am 12. Dezember 2026 lief [check-pages.mjs](../scripts/check-pages.mjs) im lokalen Anfragemodus mit **9 von 9 bestandenen Durchläufen**. Das Skript verwendet standardmäßig nur den Inhalt von `.work/pages/client/`. Es ist mit `node scripts/check-pages.mjs` wiederholbar. Der Zusatz `--public` prüft die bereitgestellte Version per anonymem GET im Projektpfad.

| Sprache | Emulierte Breiten in Pixeln |
| --- | --- |
| Deutsch | 320, 768, 1440 |
| Englisch | 390, 1440 |
| Niederländisch | 430, 1440 |
| Dänisch | 390, 1440 |

Die Prüfung erfasste den Sucheinstieg direkt unter der Navigation vor dem Titelbild, alle sieben Fotokacheln samt Bildwechsel und die Saphir-Galerie. Der Prüffall verwendete eine Anreise 30 und eine Abreise 35 Tage nach dem Berliner Tagesdatum, zwei Erwachsene, einen Hund und zwei Wäschesätze. Der Link zur bisherigen Buchungsseite wurde geprüft und blieb ungeöffnet.

Im Reiseführer blieben die Daten nach dem Merken des Hundestrands, dem Wechsel zu **Meine Reise** und dem Neuladen erhalten. Die sieben Wohnungswege pro Durchlauf führten in 63 Fällen zu einem passenden Reiseplan im Kontaktbereich. Beide E-Mail-Links je Fall ergaben insgesamt 126 korrekte Entwürfe mit passendem Betreff und Inhalt. Das Skript unterdrückte die Navigation zum Mailprogramm. Es gab keinen Versand, keinen externen Abruf und keine Reservierung. Die Ergebnisse beziehen sich auf Chromium mit emulierten Ansichten im lokalen Export.

## Isolierte Prüfung der Zwischenstufe

Die folgenden Ergebnisse wurden vor der Umstellung der GitHub-Seite auf den Anfragemodus erhoben. Den aktuellen Stand der Auslieferung dokumentiert die [Gesamtabnahme](Abnahme.md).

Die Komponententests für den lokalen Server wiederholst du mit `npm run build`, `npx playwright test tests/travel.spec.ts --project=chromium --trace on`. Prüfe den gesonderten Pages-Export nach `npm run build:pages` unter dem Projektpräfix `/haus-aquamarin/`. Wähle selbst einen Zeitraum, zwei Gäste und einen Hund. Merke den Hundestrand, lade die Seite neu und wechsle von der Karte zu Bernstein. Kontrolliere die Daten in der vorbereiteten Anfrage, ohne sie zu versenden.

| Prüfumgebung | Ergebnis am 12. Dezember 2026 |
| --- | --- |
| Isolierter Astro-/Node-Build | Typprüfung ohne Fehler. Karten-SVG und Reiseführer-Skript nur im HTML der vier Reiseführerseiten. |
| Chromium, lokaler Node-Prüfbestand | 5 von 5 [Playwright-Tests](../tests/travel.spec.ts) bestanden. Tastatur, Gruppenauswahl, Zoom, Panning, Lizenzdownload, Sprachwechsel, Gastdaten und Extras, Merkliste, kapazitätsabhängiger Wohnungstipp, Nutzung ohne Sitzungsspeicher und ohne JavaScript. |
| Darstellung und Zugänglichkeit | 320, 390, 430, 768 und 1440 Pixel bei 100 und 200 % Schriftgröße ohne horizontalen Seitenüberlauf. axe meldete im Inhaltsbereich bei 320 Pixeln für die drei Ansichten keine Verstöße in den gewählten WCAG-AA-Regelsätzen. Dies ist eine Teilprüfung. |
| Früherer Pages-Export im isolierten Test | 73 HTML-Dateien geprüft. Touch-Emulation in Chromium mit `connect-src 'none'` bei denselben fünf Breiten über alle vier Sprachen. Der damalige Test führte über eine vorgegebene Auswahl zum Hundestrand und nach dem Merken und Neuladen über die Karte zu Bernstein. Die gespeicherten Reisedaten blieben identisch. Keine Drittanfragen während dieser Abläufe. |
| Öffentliche Verweise | 25 verschiedene externe HTTPS-Ziele der deutschen Reiseführerseite einschließlich der Lizenzverweise antworteten bei separater Prüfung mit HTTP 200. |
| Firefox und WebKit | In der isolierten Prüfung scheiterte der Prozessstart auf Windows. Für den Gesamtstand gilt der aktuelle Abnahmebericht. Reale Geräte und unabhängige Personen wurden in dieser Teilprüfung nicht eingesetzt. |

Lokale Belege dieser Zwischenstufe in `.work/travel-qa/` werden weder ins Repository noch in den Pages-Export übernommen. Dazu gehören `chrome.log`, `links.log`, die fünf Playwright-Traces in `proof/` und die Bildschirmansichten `pages-de-320.png`, `pages-de-390.png`, `pages-en-430.png`, `pages-nl-768.png` und `pages-da-1440.png`.
