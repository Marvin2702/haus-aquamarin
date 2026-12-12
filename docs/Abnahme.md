# Haus Aquamarin · Abnahme der Vorschau

**12. Dezember 2026 · Lokal vorführbar. Keine Freigabe für echte Direktbuchungen.** Der Browser kann freie Wohnungen finden, die Reise ändern und ein zeitlich begrenztes Angebot bis zur letzten Übersicht prüfen. Der endgültige Klick in der Vorschau simuliert die Buchung. Im öffentlichen Modus führt die Auswahl ausschließlich zu einer unverbindlichen Anfrage. Kein Versand, keine Zahlung und keine Reservierung bei Smoobu wurden ausgelöst.

[Start am Smartphone](pruefung/start-390.png) · [320 px](pruefung/start-320.png) · [Tablet](pruefung/start-768.png) · [Desktop](pruefung/start-1440.png) · [Reisegruppe](pruefung/gaeste.png) · [Wohnung](pruefung/saphir.png) · [Gesamtkosten](pruefung/preis.png) · [Storno](pruefung/storno.png) · [Alternative](pruefung/alternative.png)

## In drei Minuten nachprüfen

In der [festen Testvorschau](http://127.0.0.1:4322/) zwei Erwachsene und einen Hund wählen. Eigene Wäsche mitbringen. Die fachliche Uhr steht auf dem 09.12.2026. Über das Ergebnis und getrennt über das Wohnungsfoto bis zur Reiseübersicht gehen. Vor dem Simulationsknopf stoppen.

| Prüffall | Soll | Sichtbares Ergebnis |
|---|---|---|
| Saphir, 14.–17.12. | 330 € Grundpreis, 85 € Pflichtzuschlag, 46 € Hund | 461 € bei Buchung an Iris, dazu 22,40 € vor Ort. **483,40 €** auf beiden Wegen. Bei Storno 414,90 € nach vorläufiger Regel. |
| Rubin, gleicher Aufenthalt | 276 € + 85 € + 46 € + 22,40 € | **429,40 €** auf beiden Wegen, Storno 366,30 €. |
| Smaragd, 14.–18.12. und eine Nacht länger | 379,00 € bzw. 354,60 € inkl. Hund | Die fünfte Nacht spart insgesamt 24,40 €. Der Gast bestätigt die Änderung selbst. |
| 29.12.–01.01. mit Hund | Kein Treffer. Zwei Tage früher nur Türkis. | 27.–30.12. **523,00 €** einschließlich 32 € Kurabgabe. Die Alternative enthält keine Silvesternacht. |
| 15.–18.03.2027, zwei Erwachsene ohne Hund | Sieben allgemeine Einschränkungen | Nur bei Saphir belegt der Kalender fünf Nächte als Minimum. |
| 15.–20.03.2027 | Sieben Angebote, Saphir 600 € Grundpreis | 600 € plus offen ausgewiesene Kurabgabe. Eine unbekannte Abgabe wird nicht als null Euro verkauft. |

Die [Lesevorschau](http://127.0.0.1:4321/) fragt aktuelle Angebote ab. Abweichungen durch Belegung und Änderungen der Preise sind möglich. Die Live-Prüfung vom 12.12. bestätigte die beiden Märzfälle. Der gebaute öffentliche Anfragemodus führte im Browser die Reise für zwei Erwachsene mit Hund einschließlich Wohnung und Datum zur Kontaktseite. Suche und Kalender kamen vom Hausdienst, Angebot und Simulation antworteten im Anfragemodus mit HTTP 403.

## Gestaltung und unabhängige Gegenprobe

| Kriterium bei 390 × 844 | [A · Bild und Suche](pruefung/start-390.png) | [B · Getrennte Bereiche](entwurf-b-start.png) |
|---|---|---|
| Lesbarkeit | Große weiße Serifenschrift, abgedunkeltes Foto. Suche auf Weiß. | Dunkle Schrift auf Weiß. Kleineres Bild. |
| Suchzugang | Schaltfläche endet bei ca. 656 px. Wohnungslink davor. | Schaltfläche endet bei ca. 701 px. Wohnungslink danach. |
| Vergleich der Dezemberreise | [Ein vollständiger Treffer](pruefung/ergebnis.png) mit großem Foto, Betrag und Preisdetails. | [Zwei kompakte Treffer](entwurf-b-preis.png) mit getrennten Beträgen. Weniger Platz für Treppen und weitere Einschränkungen. |
| Aufwand | Bei eingestellter Reise ein Klick zum Ergebnis, ein weiterer zur Übersicht. | Gleich viele vorgesehene Schritte, Preisaufteilung direkt sichtbar. Konzeptbild ohne echte Buchung. |

**Entscheidung für A.** Dieser Einstieg zeigt die tatsächliche Umgebung und die Suche früher. Für den schnellen Vergleich ist zusätzlich eine Listenansicht verfügbar. B bleibt als Bildnachweis erhalten, ohne zweite Implementierung. Die Bewertung ist ein Fachurteil. Der [unabhängige Agententest](Gasttest-Agent.md) wählte Rubin und fand danach Türkis. Tastatureingabe und Rückweg bei Nichtverfügbarkeit wurden korrigiert und erneut geprüft. Die [fünf Tests mit echten Gästen](Smartphone-Test.md) sind offen.

## Technische Nachweise

- Frische Installation über `npm ci`, TypeScript und Astro-Check, Node-Build und Prüfung der 92 Bilddateien bestanden. 31 Servertests einschließlich Zeitgrenze, Pflichtkosten, Kapazität, Ermäßigungen, fehlender Tarife, SQLite-Sperren, konkurrierender Token, Timeout, Rücklesen und separater Zahlungszustände.
- [Browser-Suite](../tests/booking.spec.ts) in Chromium mit 29 von 29 bestandenen Tests. Alle sieben Wohnungen über beide Wege, Sprache, Zurück, Neuladen, Offline, Antwortreihenfolge, Ablauf, geänderte Reise, erneute Preisbestätigung, Kontakt und Zustimmung zur Statistik. [Reflow-Prüfung](../scripts/reflow.mjs) in vier Sprachen und je 14 Zuständen bei 320, 390, 430, 768, 1024 und 1440 Pixeln mit 100 bzw. 200 % Schrift. 672 Ansichten ohne erkannten Überlauf oder geprüfte Überlappung.
- axe mit WCAG-AA-Regeln in Kernzuständen und auf 28 Inhaltsbereichen. Zusätzlich Tastatur, Fokus, Dialoge, Touch, reduzierte Bewegung und Bildausschnitte geprüft. Kein Zertifikat für vollständige Barrierefreiheit. Windows blockierte die lokalen Firefox- und WebKit-Läufe vor der Navigation. [Linux-Prüfung](../.github/workflows/check.yml) vorbereitet. Reale Geräte und Screenreader bleiben offen.
- [SEO-Prüfer](../scripts/seo.mjs) prüfte 72 Seiten, 68 Sitemap-Einträge, 360 Sprachverweise, 32 strukturierte Datensätze, 1.788 interne Links, 154 Weiterleitungen, 12 Altanker und acht Fehlerseiten. Vorschau mit 72 Meta- und HTTP-noindex-Antworten. Öffentliche Testkonfiguration mit 68 indexierbaren Seiten und vier ausgeschlossenen Buchungsseiten. Kein Karten-, Video- oder Analysedienst wird ungefragt geladen.
- [Laborwerte](pruefung/labor.json) aus fünf frischen Chromium-Kontexten bei 390 × 844, lokal ohne Drosselung. LCP 160 bis 176 ms, anfänglicher CLS unter 0,001, längstes erfasstes Interaktionsereignis 16 bis 32 ms je Durchlauf. Das ist kein Feld-INP. Die initiale Seite lud rund 773 kB einschließlich 10 kB JavaScript. Keine belastbaren Felddaten oder Conversionrate. Nach Freigabe am 75. Perzentil LCP ≤ 2,5 s, INP ≤ 200 ms und CLS ≤ 0,1 prüfen.

## Entscheidung vor jedem Echtbetrieb

1. Iris und Kontoverantwortliche müssen pro Wohnung Pflichtzuschlag, Extras, Belegung einschließlich Kleinkindern, Endreinigung und aktivierte Zahlarten mit Smoobu abgleichen. Der historische Smoobu-Schritt mit Hund zeigte zunächst 376 €, ohne den Pflichtzuschlag. Die sieben offiziellen Widget-Verweise lieferten die korrekten IDs. Die direkte Chromium-Abfrage der Buchungsseite wurde durch die Browserprüfung mit 403 gestoppt. Es gibt keinen Beleg für eine korrekte Übergabe aller Werte im Konto.
2. Stornofassung und Bezugsbetrag klären. Derzeit gilt im Modell bis 30 Tage kostenlos, 29 bis 15 Tage 50 %, ab 14 Tagen 90 % auf Unterkunft inklusive gewählter Extras ohne Kurabgabe. Iris’ Entwurf weicht ab. Einzug der Kurabgabe, Zahlungsfristen und Tarif ab 08.01.2027 bestätigen. [Quellen und Entscheidungsbedarf](Preise.md).
3. [Wohnungsdetails](Wohnungen.md), [Texte und Kontaktadressen](Inhalte.md), Rechte an Fotos und Gästestimmen sowie Rechts- und Sprachfassungen abschließend freigeben. Neue Ursprünge, Mailzustellung, Datenschutz und Betriebsüberwachung mit IONOS testen. Der produktive Anfrageweg bleibt ohne bestätigten Versand auf Telefon und E-Mail beschränkt.
4. Über einen einzigen verbindlichen Abschluss erst nach Kontotest entscheiden. Ein eigener Live-Schreibadapter ist nicht freigeschaltet. Eine echte Reservierung mit Rücklesen, Abgleich, Zahlung und Rückabwicklung erfordert eine getrennte Freigabe. Bis dahin lässt sich allein die Anfragevariante zur Veröffentlichung vorbereiten. [Betriebs- und Rückkehrplan](Betrieb.md).

## Geprüfte Ausgangsstände

Am 12.12.2026 per GitHub-Deployment und Statusabfrage sowie lokalem Commitvergleich bestätigt. Der Neubau entstand in einem getrennten Klon von [Marvin2702/haus-aquamarin](https://github.com/Marvin2702/haus-aquamarin), Ausgangscommit `22602b6`.

| Quelle | Erfolgreiches Deployment | Branch | SHA |
|---|---|---|---|
| [Iris](https://api.github.com/repos/IrisBorck/borck-webseite-neu/deployments/8353794533/statuses) | 07.12.2026 | `work/apartments-direkt` | [023783aeb18245cd52cbed738b975f2129548424](https://github.com/IrisBorck/borck-webseite-neu/tree/023783aeb18245cd52cbed738b975f2129548424) |
| [Marvin](https://api.github.com/repos/Marvin2702/Borck/deployments/5584698122/statuses) | 24.07.2026 | `main` | [1a84d1e605ce0b51ec0dc79555c663109cfd3980](https://github.com/Marvin2702/Borck/tree/1a84d1e605ce0b51ec0dc79555c663109cfd3980) |

[Bestehende Hausseite](https://www.nordsee-buesum-fewo.de/) und [verlinkte Konditionen](https://www.nordsee-buesum-fewo.de/ueber-mich#AGBundBuchungsbedingungen) wurden zusammen mit den zwei Projektdateien und den lokalen Bildschirm- und Trace-Aufzeichnungen vom 09.12. geprüft. Die Aufzeichnungen bleiben außerhalb des neuen Git-Bestands.
