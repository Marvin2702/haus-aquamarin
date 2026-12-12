# Gasttest der lokalen Vorschau

**Stand 12. Dezember 2026 · Agentenprüfung mit Playwright und Chromium · Bedingungen HA-2026-12-12.2**

In der aktuellen Vorschau erreichte ich für beide Reisen die letzte Übersicht. Die Vorschau kennzeichnet die Preise und die Verfügbarkeit als Testdaten. Die Checkbox für die Bedingungen blieb leer. Ich habe „Buchung simulieren“ weder angeklickt noch per Tastatur aktiviert.

## Entscheidung als Gast

Ich würde **Rubin für insgesamt 429,40 €** wählen. Die Wohnung hat ein Doppelbett, liegt im Erdgeschoss und hat eine Terrasse. Hunde sind ausdrücklich willkommen. Von den vier angezeigten Treffern war Smaragd mit 318,40 € günstiger, hat aber zwei Einzelbetten und eine offene Außentreppe aus Stahl. Mit Hund würde ich für das Erdgeschoss 111,00 € mehr zahlen. Das ist eine Präferenz in diesem Szenario.

Für beide Reisen habe ich zwei Erwachsene, einen Hund und keine weiteren Extras gewählt. Bettbezüge und Handtücher bringen wir selbst mit.

| Position laut Vorschau | Rubin, 14.–17.12.2026 | Türkis, 27.–30.12.2026 |
| --- | ---: | ---: |
| Unterkunft, drei Nächte | 276,00 € | 360,00 € |
| Kurzreisezuschlag | 85,00 € | 85,00 € |
| Ein Hund | 46,00 € | 46,00 € |
| Bei Buchung fällig | 407,00 € | 491,00 € |
| Kurabgabe vor Ort, vier Kalendertage | 22,40 € | 32,00 € |
| **Gesamtkosten** | **429,40 €** | **523,00 €** |
| Stornierung zur Testzeit 09.12.2026 | 90 % von 407,00 € | 90 % von 491,00 € |
| **Stornokosten am Testtag** | **366,30 €** | **441,90 €** |

Die Einzelbeträge ergeben jeweils die angezeigte Summe. Für beide Reisen ist bei Buchung der volle Aufenthaltspreis an Iris zu überweisen. Die Kurabgabe wird bei Anreise fällig und ist spätestens am Folgetag zu zahlen. Die vorläufige Stornoregel berücksichtigt die Kurabgabe nicht. Eine Ersatzvermietung wird laut Vorschau angerechnet. Für Rubin endete die kostenlose Stornofrist am 14.11.2026, für Türkis am 27.11.2026.

**Für den 29.12.2026 bis 01.01.2027** meldete die Suche keine direkt buchbare Wohnung. „Daten übernehmen“ zeigte Türkis als einzigen Treffer für den 27.–30.12.2026. Der Hund, die zwei Erwachsenen und der Preis blieben bis zur Reiseübersicht erhalten. Die Wohnung liegt im ersten Stock. Die Alternative setzt flexible Daten voraus und schließt die Silvesternacht aus.

## Aktuelle Prüfung auf Port 4352

Ein unabhängiger Durchlauf am fachlichen Testtag 09.12.2026 bestätigte die Preise und die Stornobeträge in der Tabelle. Für Türkis gelten in dieser Vorschau ebenfalls 90 %. Die zuvor dokumentierte Stornostufe ist überholt.

- Die Beträge für Rubin stimmten in den Preisdetails, auf der Wohnungsseite und in der Reiseübersicht überein. Nach dem Öffnen der Bedingungen und über „Reise ändern“ blieben Zeitraum und Hund erhalten.
- Die Alternative war schon vor der Übernahme als „2 Tage früher · Abreise vor Silvester“ gekennzeichnet. Die Preisdetails und die Reiseübersicht zeigten jeweils 523,00 €.
- Auf „Wohnungen vergleichen“ füllt auch in der Listenansicht eine Wohnung fast den ganzen Bildschirm. Beim vierten Treffer musste ich mir die ersten Preise merken. Kleinere Bilder und eine kompakte Zeile mit Name, Etage, Treppenhinweis und Gesamtpreis würden den Vergleich erleichtern.

Chromium mit Touch-Emulation, 390 × 664 CSS-Pixel, deutschsprachige Oberfläche. Die Datumsfelder wurden direkt ausgefüllt. Der native Kalender eines echten Geräts blieb ungeprüft. Nur lokale Aufrufe, keine persönlichen Eingaben und kein Absenden. Die lokalen Playwright-Traces `rubin.zip`, `vergleich.zip`, `tuerkis.zip` und die Screenshots liegen unter `.work/gast-final/`.

## Frühere Bedienprüfung auf Port 4322

| Beobachtung | Befund bei der Wiederholung |
| --- | --- |
| Manuelle Datumseingabe | Anfangs blieben Teileingaben unsichtbar und die Abreise wurde beim Tippen des Jahres geleert. Nach der Korrektur waren die aktiven Segmente erkennbar. An- und Abreise ließen sich auf beiden Breiten vollständig tippen. |
| Reisegruppe | Escape verwarf die Auswahl und gab den Fokus an „Gäste & Hunde“ zurück. Beim zweiten Durchgang blieb der Hund nach „Übernehmen“ erhalten. Auf 320 × 568 px liegt die Bestätigung zunächst unter dem sichtbaren Dialogbereich. Scrollen und Tab führten zum Knopf. |
| Suche und Preisvergleich | Der Fokus wechselte nach der Suche sichtbar zu den Ergebnissen. „Preisdetails“ ließ sich mit Enter öffnen. Im Zahlungs- und Stornobereich waren die Beträge auf beiden Breiten vollständig lesbar. An den geprüften Stellen gab es keinen horizontalen Seitenüberlauf. |
| Nicht verfügbare Wohnung | Bernstein meldete zunächst pauschal, keine Wohnung sei frei. Nach der Korrektur bezog sich der Hinweis auf Bernstein. „Wohnungen vergleichen“ führte mit unveränderten Daten und Hund zurück zu vier von sieben Treffern. |
| Reiseübersicht | Auf 320 px führte die Tastatur von der Suche über die Preisinformationen bis zur leeren Checkbox. Auf 390 px prüfte ich zusätzlich den Weg über die Detailseite von Rubin. |

### Hinweise aus der früheren Prüfung

- Die Alternativkarte für den Jahreswechsel sollte den Unterschied direkt benennen, etwa „Zwei Tage früher, Abreise vor Silvester“. Das erleichtert die Entscheidung bei festen Reisedaten.
- Im getesteten Windows-Chromium zeigte das fokussierte native Datumsfeld Monat, Tag und Jahr. Außerhalb des Fokus stand das deutsche Format. Das Verhalten auf einem deutsch konfigurierten iPhone und Android-Gerät sollte separat geprüft werden.
- Im ersten Nachtest bei Bernstein stand unter der Alternative für fünf Nächte erneut „Für diese Daten nicht direkt buchbar“. Diese Wiederholung kann sich aus Sicht des Gastes auf den Alternativzeitraum beziehen. Der Hinweis beim ursprünglichen Zeitraum reicht aus.

### Aussagekraft und Wiederholung der früheren Prüfung

Dies ist ein aufgabenbezogener Durchlauf eines KI-Agenten aus Gastsicht, ohne Einblick in den Anwendungscode oder andere Testergebnisse. Ich habe keine Gäste beobachtet oder befragt. Der Durchlauf erlaubt keine Aussage zu Aufgabenerfolg, Verständnis oder Buchungswahrscheinlichkeit bei echten Gästen. Für die nächste Testrunde sollten Gäste ohne Hilfestellung die Gesamtkosten, den heute fälligen Stornobetrag und den Abreisetag der Alternative nennen.

Geprüft wurde die lokale Vorschau unter `http://127.0.0.1:4322/` in zwei getrennten Chromium-Kontexten mit simulierten 390 × 844 und 320 × 568 CSS-Pixeln, Touch und Tastatur. Externe Browseranfragen waren blockiert. Keine Live-Abfrage, kein Versand, keine Buchung und keine Zahlung. Reale Mobilgeräte, Screenreader, Live-Tarife, Rechtslage und die Funktion nach der letzten Bestätigung waren nicht Gegenstand dieses Tests.

Das Skript `scripts/gasttest.mjs` läuft bei aktiver Vorschau mit `node scripts/gasttest.mjs`. Es speichert Ansichten unter `.work/gasttest-<Breite>-<Schritt>.png`. Die Prüfung fand am 12.12.2026 statt. Die fachliche Uhr war auf den 09.12.2026 eingefroren. Beide Tage ergeben für diese Reisen dieselbe Stornostufe. Für die Wiederholung wurde der Port des Skripts auf die feste Testvorschau 4322 geändert. Bei einer anderen lokalen Reihenfolge der Datumssegmente kann `HA_DATE_ORDER=DMY` erforderlich sein.

### Nachkontrolle der früheren Prüfung

Die doppelte Meldung unter der Alternative bei Bernstein wurde entfernt. Die Alternative zum Jahreswechsel benennt jetzt die Verschiebung um zwei Tage und die Abreise vor Silvester. Der [Bildnachweis](pruefung/alternative.png) gehört zur finalen Vorschau.
