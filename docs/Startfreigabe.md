# Haus Aquamarin · Was ein Gast heute tun kann

**Stand 15. Dezember 2026. Die [GitHub-Vorschau](https://marvin2702.github.io/haus-aquamarin/) kann geteilt werden. Der Wechsel der Hausdomain ist noch gesperrt.** Der [bisherige Buchungsweg](https://www.nordsee-buesum-fewo.de/) bleibt erhalten. Die Freigabe für Quellcode und Vorschau umfasst keine echte Transaktion.

## Aktuelle Prüfung

- Die Buchungsleiste übernimmt Gäste und Hunde auch ohne Reisedatum. Gelöschte Reisedaten bleiben beim Wechsel von Kontakt zur Suche leer. Die Kacheln zeigen vor der Suche den [üblichen Grundpreis](Kalender.md), bei einer konkreten Suche die Kosten des gewählten Aufenthalts oder den Grund für eine Einschränkung.
- Bei einem zu kurzen Aufenthalt zeigt die Vorschau passende Abreisetage für die gefilterten Wohnungen. Die Anzahl der Treffer berücksichtigt die Belegung, die Ausstattung und den Mindestaufenthalt. Sie sagt auf GitHub weiterhin nichts über freie Termine aus.
- Für sieben Wohnungen in vier Sprachen wurden 28 Anfragewege und 28 Direktabschlüsse isoliert geprüft. Das [Prüfskript](../scripts/verify-release.mjs) fängt die Antworten des Anbieters ab. Nach dem Absenden bleiben Vorgangsnummer und ursprünglich gewählte Reise beim Ändern der Suchdaten sichtbar. Für den Livebetrieb fehlen die unten aufgeführten Nachweise.

Der [aktuelle Prüflauf](https://github.com/Marvin2702/haus-aquamarin/actions/workflows/check.yml) bezieht sich auf den jeweiligen Quellstand. Die älteren Screenshots und Preisbeispiele in der folgenden Tabelle dokumentieren die Prüfung vom 12. Dezember 2026.

| Ziel | System und Ergebnis | Stand |
|---|---|---|
| Sofort zur passenden Wohnung | [Mobil](pruefung/start-390.png) und [Desktop](pruefung/start-1440.png) zeigen die Suchmaske direkt unter der Navigation. Sieben Kacheln mit Originalfotos, Belegung, Betten, Etage und Außenbereich. [Kompakte Liste](pruefung/live-liste.png) zum Preisvergleich. | Umsetzung geprüft |
| Preise ohne zusätzliche Eingabe | Die [lokale Kundenansicht](http://127.0.0.1:4336/) holt nach Auswahl des Zeitraums automatisch Daten vom Hausdienst. [Sieben Treffer](pruefung/live-suche.json) für 15.–20.12.2026, zwei Erwachsene und ein Hund. Saphir 629,60 €, Rubin 540,60 € inkl. Abgabe. [Bild](pruefung/live-desktop.png) | Live-Lesen geprüft, Preise vorläufig |
| Öffentlich teilen | Alle sieben Preis- und Belegungskalender sind im Server integriert. GitHub zeigt die [datierten Preise](Kalender.md), den [Vergleich](pruefung/vergleich.png) und [Extras](pruefung/extras.png) ohne Fremdseite. Der Gast kann einen E-Mail-Entwurf erstellen. Die Verfügbarkeit bleibt dort offen. | Statisch, ohne Direktabschluss |
| Gesamtkosten und Alternative verstehen | Im festen Testsystem am 09.12.2026 entsprachen 483,40 € für Saphir, 429,40 € für Rubin und [523 € für Türkis vor Silvester](pruefung/alternative.png) dem Soll. [Unabhängige Prüfung](Gasttest-Agent.md) | Simuliert, 0/5 echte Testgäste |
| Büsum planen | [Karte und Meine Reise](Reise.md) mit 25 Zielen, Merkliste und Verknüpfungen zu Wohnungen. Reisedaten bleiben im selben Tab erhalten. | Vier Sprachen geprüft |
| Einmal buchen, bezahlen und Bestätigung erhalten | Der [neue Abschluss](pruefung/direkt-formular.png) prüft Preis und Zustimmung erneut. [Anbieterabgleich](Smoobu.md) zeigte bei zwei Hunden 23 € zu viel je Wohnung und fehlende 85 € bei drei Kurzreisefällen. Bisher kein realer Beleg für Eintrag, Sperre, Nachricht, Zahlung oder Rückabwicklung. | Gesperrt |

## Was den Start noch blockiert

1. **Marvin oder Iris** stellt den Zugriff auf Smoobu und IONOS in einem geschützten Serverprofil bereit und nennt ausschließlich den Zugriffsweg. Für den ersten lesenden Abgleich sind Smoobu-Kundenkennung, API-Schlüssel und Signaturgeheimnis im Laufzeitprofil sowie Einsicht in Kanal, Preise, Nachrichten und Buchungseinstellungen nötig. Bei IONOS zuerst Vertrag, Node-Unterstützung, HTTPS, persistenten Speicher und Wiederherstellung einsehen. Keine Zugangsdaten im Chat oder Git. [Variablen](../.env.example)
2. **Iris und technische Betreuung** gleichen die Gebühren, den Preis je Wohnung, Kontoinhaber und Bankverbindung, Überweisung, Kurabgabe und automatischen Versand im Konto ab. Nur ein Bestätigungsweg. Für Abreisen nach dem 07.01.2027 fehlt der belastbare [amtliche Tarif](Preise.md). Vor dem Wechsel sind [Rechtsprüfung](Recht.md), Rechte und die Erreichbarkeit des freigegebenen Postfachs zu bestätigen. Google-Rezensionen benötigen getrennt einen freigegebenen Places-Zugang und das verifizierte Profil. Sie blockieren keine Buchung.
3. **Marvin und Iris** geben nach dem Abgleich einen konkret bezifferten Test und seine Rückabwicklung frei. Vorher Wohnung und Termin frisch prüfen und Empfänger, Betrag, Zahlung und Storno schriftlich festhalten. Bevorzugt im Anbieter-Testkonto. Für alle sieben Wohnungen liegen isolierte Funktionstests vor. Der produktive Abgleich ist für jede Wohnung separat nachzuweisen. Jede Anbieterreferenz, Kalender- und Kanalblockierung, Bestätigung und Zahlung separat kontrollieren.
4. **Technische Betreuung** prüft geschütztes Staging, Sicherung und Wiederherstellung. **Marvin** gibt den Wechsel und die Rückkehr bei Fehlern ausdrücklich frei. Dann Domain, HTTPS, Weiterleitungen, alle Buchungswege und Zahlungsstände nach [Betriebsplan](Betrieb.md) prüfen. Alte Buchungen und Referenzen bleiben bestehen.

**Kostenstand** · Die Preise für sieben Einheiten bei [Smoobu](https://www.smoobu.com/de/preise/) und das tatsächliche [IONOS-Paket](https://www.ionos.de/server/server-mieten) sind nur im Vertrag belastbar. Keine neuen Bestellungen. Optionaler [Google-Places-Tarif](https://developers.google.com/maps/billing-and-pricing/pricing) für Place Details Enterprise + Atmosphere mit 1.000 kostenlosen Abrufen pro Monat, danach in der ersten Preisstufe 25 USD je 1.000. Abrechnung vor Aktivierung prüfen. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) bleibt auf die Vorschau beschränkt.

[Technische Abnahme und Nachweise](Abnahme.md) · [Kurzleitfaden für Iris](Betrieb.md) · [Test mit Gästen](Smartphone-Test.md)
