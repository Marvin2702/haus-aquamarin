# Abnahme mit fünf Gästen

**Stand 12.12.2026 · offen, 0 von 5 Personen.** Die technische Agentenprüfung ist separat dokumentiert. Sie liefert keine Erfolgsquote für reale Gäste.

## Vorbereitung für die Testleitung

1. Einen frischen, nicht öffentlichen Prüfbestand mit `PUBLIC_STAGING=true`, `INVENTORY=fixture`, `FIXTURE_NOW=2026-12-09T12:00:00+01:00` und `CONTACT_ENABLED=false` verwenden. Die Testvorschau auf 127.0.0.1 ist nur am Entwicklungsrechner erreichbar. Für eigene Smartphones eine freigegebene, zugangsgeschützte HTTPS-Testadresse mit passender `BOOKING_ORIGIN` einrichten. Die Adresse im Astro-Hostfilter zulassen und neu bauen. Keine öffentliche Freigabe und keine privaten Eingaben.
2. Fünf Personen einzeln am eigenen Smartphone testen. Betriebssystem, Browser, Fensterbreite und Sprache festhalten. Jeweils mit leerer Sitzung starten. Keine Namen, Kontakte, Gesundheitsangaben oder Tonaufnahmen erheben.
3. Zuerst nur die Aufgabe zeigen. Weder Wohnung noch Preis, Klickweg oder Alternativdatum verraten. Erst wenn die erste Aufgabe abgeschlossen ist, den nicht buchbaren Zeitraum nennen. Vor dem Auslösen der Simulation stoppen.

## Wortlaut für die Testperson

> Ihr reist zu zweit mit Hund für drei Nächte nach Büsum. Findet eine passende Wohnung, nennt die Gesamtkosten und eure Stornokosten und geht bis vor die verbindliche Buchung. Findet danach eine Alternative für einen nicht buchbaren Zeitraum.

Für die erste Reise sind es **14. bis 17. Dezember 2026**, zwei voll zahlende Erwachsene und ein Hund. Ihr bringt Bettwäsche und Handtücher mit. Heute ist im Test der 9. Dezember. In der zweiten Aufgabe wollt ihr **29. Dezember 2026 bis 1. Januar 2027** verreisen. Ihr könnt eure Reise um ein paar Tage verschieben.

## Auflösung nur für die Testleitung

| Erste Reise | Haus inkl. Hund und Kurzreise | Kurabgabe | Gesamtkosten | Storno am Testtag |
|---|---:|---:|---:|---:|
| Saphir | 461,00 € | 22,40 € | 483,40 € | 414,90 € |
| Rubin | 407,00 € | 22,40 € | 429,40 € | 366,30 € |
| Türkis | 491,00 € | 22,40 € | 513,40 € | 441,90 € |
| Smaragd | 296,00 € | 22,40 € | 318,40 € | 266,40 € |

Die Beträge gelten für die Vorschauannahme zur Stornierung vor einer möglichen Ersatzvermietung. Die erste Reise ist sofort vollständig an Iris zu zahlen, die Kurabgabe separat bei Ankunft. Die Stahltreppe bei Smaragd sollte für den Hund in Betracht gezogen werden. Andere begründete Wohnungsentscheidungen sind gleichwertig.

**Zweite Aufgabe.** Für den gewünschten Jahreswechsel ist kein direkter Treffer möglich. Der nachgeprüfte Ersatz vom 27. bis 30. Dezember ist Türkis, mit einem Hund 491 € ans Haus und 32 € Kurabgabe, zusammen 523 €. Heute wären 245,50 € Storno fällig. Silvester ist nicht enthalten. Die Testperson muss die Änderung selbst übernehmen.

## Protokoll und Entscheidung

| Person | Gerät, Browser, Sprache | Wohnung und Grund | Gesamt korrekt | Storno korrekt | Reise vor Abschluss korrekt | Alternative übernommen | Hilfe und Hürden |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |

Eine Lösung zählt nur, wenn beide Aufgaben selbstständig gelingen und die Testperson die Kosten korrekt benennen kann. Ziel sind fünf von fünf richtigen Lösungen. Kritische Befunde korrigieren, betroffene Abläufe erneut prüfen und die nächste Runde getrennt dokumentieren. Eine solche Beobachtung ist kein Nachweis einer Conversion-Steigerung.
