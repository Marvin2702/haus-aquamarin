# Wohnungsdaten und Fotos

**Stand 12. Dezember 2026.** Die sieben Wohnungen bieten laut [Hausübersicht](https://www.nordsee-buesum-fewo.de/apartments) zusammen 25 reguläre Schlafplätze. Acht Plätze entfallen auf vier Etagenbetten. Die Flächen sind Näherungswerte der Wohnungen. Angaben zu Etagen und niedrigen Duscheinstiegen sind keine Zusage eines stufenlosen Zugangs. Die beschriebenen Wohnungen und die verwendeten Fotos sind für das Projekt freigegeben. Die Freigabe umfasst keine Änderungen am Smoobu-Konto oder an der veröffentlichten Website.

## Quellenabgleich

Die Links in der Tabelle führen zu den jeweiligen Detailseiten des Hauses. In deren HTML stimmen die IDs in Kalender und Buchungswidget bei allen sieben Wohnungen mit [Iris’ Inventar](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/apartment-search.mjs) und [Marvins Wohnungsdaten](https://github.com/Marvin2702/Borck/tree/1a84d1e605ce0b51ec0dc79555c663109cfd3980/src/content/apartments) überein. Der neue [Leseabgleich](Smoobu.md) bestätigt je Wohnung die sichtbare Titelauswahl, den Zeitraum, zwei Reisende und den Grundpreis vom 18. bis 23. Januar 2027. Die [Einzelbelege](pruefung/smoobu/result.json) zeigen zugleich die Preisfehler bei Hund und Kurzreise. Die vollständige Kontoprüfung und eine echte Reservierung stehen aus.

| Wohnung | Smoobu-ID | m² / Plätze | Lage und Außenbereich | Aufteilung und Ausstattung | Fotos |
| --- | ---: | --- | --- | --- | ---: |
| [Saphir](https://www.nordsee-buesum-fewo.de/saphir) | 133655 | 60 / 4 | EG, Terrasse zum Garten | Zwei Schlafzimmer, Doppelbett und Etagenbett. Induktion, Kombibackofen, Geschirrspüler, kleines Duschbad. | 8 |
| [Rubin](https://www.nordsee-buesum-fewo.de/rubin) | 133683 | 60 / 4 | EG, Terrasse zum Garten | Zwei Schlafzimmer, Doppelbett und Etagenbett. Ceranfeld, Backofen, Regendusche mit niedrigem Einstieg. | 6 |
| [Opal](https://www.nordsee-buesum-fewo.de/opal) | 133658 | 55 / 4 | 1. OG, zwei Balkone, davon einer mit seitlichem Deichblick | Zwei Schlafzimmer, Doppelbett und Etagenbett, Mini-Geschirrspüler und kleines Duschbad. | 7 |
| [Türkis](https://www.nordsee-buesum-fewo.de/tuerkis) | 133656 | 57 / 4 | 1. OG, kleiner Balkon mit Deichblick | Zwei Schlafzimmer, Doppelbett und Etagenbett. Induktion, großer Geschirrspüler, kleines Duschbad. | 6 |
| [Topas](https://www.nordsee-buesum-fewo.de/topas) | 133657 | 76 / 5 | 2. OG, kleiner Balkon mit Meerblick über den Deich | Zwei Schlafzimmer, Doppelbett und drei Einzelbetten, Dachschrägen, Mini-Geschirrspüler, Mikrowelle mit Grill und Duschbad. | 7 |
| [Bernstein](https://www.nordsee-buesum-fewo.de/bernstein) | 133660 | 35 / 2 | EG, eigener Eingang mit einer Stufe und Terrasse | Separates Schlafzimmer mit Doppelbett. Duschbad, Mikrowelle, kein Backofen oder Geschirrspüler. | 6 |
| [Smaragd](https://www.nordsee-buesum-fewo.de/smaragd) | 133659 | 28 / 2 | 1. OG, offene Außentreppe aus Stahl. Balkon mit seitlichem Deichblick | Studio mit zwei Einzelbetten im Wohnbereich. Zwei Kochzonen, Mikrowelle und Duschbad. | 6 |

Weitere Quellen sind [Iris’ Wohnungsliste](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/home.ts), [das Ausstattungsverzeichnis für Saphir](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/data/saphir-equipment.ts) und [die FAQ des Hauses](https://www.nordsee-buesum-fewo.de/).

## Abweichungen und Entscheidungen

- **Rubin.** Die aktuelle Hausseite und Marvin nennen 180 cm Bettbreite, Iris nennt 200 cm. Die freigegebene Darstellung nennt nur „Doppelbett“. Ein auf dem Küchenfoto mögliches Gerät genügt nicht als Nachweis eines Geschirrspülers. Breite und Geschirrspüler erst nach Vor-Ort-Abgleich ergänzen.
- **Türkis und Topas.** Die aktuelle Bestandsübersicht, beide Detailtexte und beide Repositories bestätigen jeweils einen kleinen Balkon. Für Türkis ist der Deichblick belegt. Bei Topas sieht man auf dem Foto über den Campingplatz zum Deich und dahinter einen schmalen Streifen Meer. [Ein älteres Protokoll](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/docs/APARTMENTS-SUCHE-2026-09-27.md) bezeichnet den Blick als seitlich. Die aktuelle Fassung verspricht weder eine bestimmte Blickrichtung noch ein freies Panorama. Auf beiden alten Seiten enthält die Galerieüberschrift fälschlich „Saphir“. Bildnamen, Motive, Alt-Texte und Projektzuordnung wurden je Wohnung abgeglichen.
- **Smaragd.** Das Zahlenfeld bei Marvin zählt ein Schlafzimmer, der Text und die übrigen Quellen zeigen ein Studio. Die neue Seite nennt null separate Schlafzimmer und kennzeichnet die offene Außentreppe bereits im Vergleich. Die Angaben zum Zusatzprogramm der Mikrowelle weichen voneinander ab. Deshalb steht dort nur „Mikrowelle“.
- **Flächen und Zugang.** Bei Saphir, Rubin und Bernstein stehen in Marvins Merkmalen Wohnungsflächen bei den Terrassen. Für die Terrassen selbst liegen keine belegten Maße vor. Bei Opal, Türkis und Topas weisen wir als Planungshilfe auf Treppen hin. Für exakte Schwellen, Stufenzahlen und einen gegebenenfalls geeigneten Zugang muss Iris vor Ort nachmessen.
- **Kinder und Hunde.** [Iris’ Suchlogik](https://github.com/IrisBorck/borck-webseite-neu/blob/023783aeb18245cd52cbed738b975f2129548424/src/lib/search-party.mjs) zählt ab drei Jahren einen regulären Platz. Kinder unter drei reisen zusätzlich mit und müssen angegeben werden. Die [Hausbedingungen](https://www.nordsee-buesum-fewo.de/ueber-mich) verlangen die Bestätigung der tatsächlichen Personenzahl. Für Kleinkinder und Hunde ist keine pauschale Hausobergrenze vorgesehen. Die Eingabelänge ist rein technisch. Verfügbare Babybetten und Hochstühle sowie praktische Eignung für die konkrete Gruppe gesondert prüfen. Hunde sind in allen sieben Wohnungen willkommen. Pro Aufenthalt kosten der erste Hund 46 € und jeder weitere 23 €. Das bisherige Formular erlaubt zwei Hunde und berechnet jeweils 46 €. Diese abweichende Anbieterlogik wurde nicht als Hausregel übernommen.
- **Zahlung und Storno.** Für den Neubau gelten Überweisung und die [versionierte Hausregel](../src/lib/policy.ts). Bis 30 Tage vor Anreise ist die Stornierung kostenlos, ab 29 Tagen und bei Nichtanreise beträgt die Pauschale 90 % des Aufenthalts einschließlich Zuschlägen und Extras ohne Kurabgabe. Die [Bedingungen](../src/data/info.ts) berücksichtigen Ersparnisse, Ersatzvermietung und den Nachweis geringerer oder fehlender Schäden. Bestehende Verträge behalten ihre vereinbarte Fassung.

## Fotos prüfen und pflegen

Die Bildauswahl verwendet 46 Motive aus [Marvins Bildbestand](https://github.com/Marvin2702/Borck/tree/1a84d1e605ce0b51ec0dc79555c663109cfd3980/public/images). Das [Importscript](https://github.com/Marvin2702/Borck/blob/1a84d1e605ce0b51ec0dc79555c663109cfd3980/scripts/import-original-galleries.mjs) ordnet die Motive den Originalseiten zu. Zusätzlich stammt `opal-2.jpg` aus demselben Bestand und zeigt Opals offene Küche. Die Vorlagen enthalten keinen nachgewiesenen Wohnungsgrundriss. Der Lageplan des Hauses ist dafür ungeeignet.

Die Reihenfolge und die vier Sprachfassungen pro Foto stehen in [homes.ts](../src/data/homes.ts). Das erste Bild ist das Titelbild. Der Name in `photo(...)` entspricht der JPEG-Datei ohne Endung. Es folgen die Bildtexte auf Deutsch, Englisch, Niederländisch und Dänisch sowie Breite und Höhe. Voreinstellung ist 1600 × 1200 px. Die Ausgabe behält den vollständigen Bildausschnitt. Vor einem Bildwechsel Rechte, Wohnung, Raum und Aktualität mit Iris prüfen.

```sh
# Im Projektverzeichnis nach npm ci
node --import tsx scripts/photos.mjs --check
# Optionaler Leseabgleich mit den sieben bisherigen öffentlichen Detailseiten
node --import tsx scripts/photos.mjs --check --live
# Neuaufbereitung aus einem Ordner mit allen referenzierten JPEG-Dateien
node --import tsx scripts/photos.mjs "Pfad/zum/Bildbestand"
```

Der lokale Prüflauf kontrolliert Zuordnungen, vier Sprachfassungen, Varianten, Maße, Dateigrenzen und verwaiste WebP-Dateien. Am 12.12.2026 bestanden alle 92 Varianten. Die 720-Pixel-Dateien waren höchstens 100.020 Byte groß, die Vollbilder höchstens 426.096 Byte. Der zusätzliche Leseabgleich bestätigte alle sieben IDs. Nach Umschalten der Domain muss die Prüfung gegen die Altseiten deaktiviert bleiben.

## Nach einer Bestandsänderung

1. Die dauerhafte Kennung, Smoobu-ID und reguläre Plätze in [contract.ts](../src/lib/contract.ts) mit dem Konto vergleichen. Etage, Stufen, Bettentypen, Außenbereich und Bilder in [homes.ts](../src/data/homes.ts) für alle vier Sprachen zusammen prüfen. Bei Unsicherheit nur die belegten Merkmale verwenden.
2. In [Reiseführer und Wohnungslinks](Reise.md) dieselbe Wohnung prüfen. Der Hinweis auf ein passendes Apartment ist kein Beleg dafür, dass es zum gewünschten Termin frei ist. Im statischen Export entsteht nur ein Anfrageentwurf. Die bestehende Hausseite öffnet ohne übertragene Daten.
3. Auf der Servervorschau je Wohnung einmal über Suchtreffer und einmal über das Foto gehen. Wohnung, An- und Abreise, Gruppe, Hunde, Extras und Kosten beim Zurückgehen, Neuladen und Sprachwechsel prüfen. Die tatsächliche Anlage und Rückprüfung im Konto erfolgt nur nach Freigabe nach der [Betriebsanleitung](Betrieb.md).
