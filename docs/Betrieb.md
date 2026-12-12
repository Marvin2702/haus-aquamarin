# Haus Aquamarin betreiben

**Stand 12. Dezember 2026. Der neue Abschluss ist gesperrt.** Das neue Projekt soll genau einen verbindlichen Buchungsweg haben. Gäste buchen auf der Hausseite, der Server legt die Reservierung in Smoobu an und prüft sie dort. Die bisherige [Hausseite](https://www.nordsee-buesum-fewo.de/) bleibt bis zum nachgewiesenen, ausdrücklich freigegebenen Wechsel in Betrieb. Der [Anbietertest](Smoobu.md) zeigt, warum dessen eingebettetes Formular den gewählten Aufenthalt derzeit nicht zuverlässig abrechnet.

## Kurzanleitung für Iris

| Anlass | Was du tust |
|---|---|
| Saisonpreis oder Mindestaufenthalt ändern | In Smoobu die richtige [Wohnung](Wohnungen.md) und den Zeitraum wählen. Alten Wert festhalten. Nach der Änderung den vollständigen Aufenthalt für zwei Erwachsene und für eine Familie vergleichen. Vier und fünf Nächte getrennt prüfen. |
| Belegung pflegen | Buchungen, Eigennutzung und Sperrzeiten im Smoobu-Kalender pflegen. Datum, Wohnung, An- und Abreisetag prüfen. Nach Änderungen zusätzlich die betroffenen Vertriebsportale prüfen. Das lokale Prüfregister ist kein zweiter Kalender. |
| Hund, Wäsche, Reinigung oder Zuschläge ändern | Vor einer Änderung die technische Betreuung einbeziehen. Den Zuschlag für eine bis vier Nächte nicht pauschal für alle Aufenthalte als Pflichtleistung einstellen. Die Website und das Konto müssen jede Position genau einmal berücksichtigen. |
| Neue Reservierung | Die Referenz beginnt mit `HA-`. In Smoobu muss genau eine passende Reservierung stehen. Wohnung, Nächte, Gäste, Hunde, Extras, Preis, Anzahlung und Nachricht prüfen. Bei unklarer Zuordnung keine weitere Buchung anlegen. |
| Überweisung | Kontoauszug anhand von Referenz, Betrag und Fälligkeit prüfen. Tatsächliche Anzahlung oder vollständige Zahlung bei der zugehörigen Reservierung in Smoobu vermerken. Die Technik gleicht den Status anschließend ab. Kurabgabe getrennt führen. Die Anwendung liest kein Bankkonto. |
| Offener Fall | Referenz, Wohnung und Zeitraum an die autorisierte Betreuung geben. Bis zur Klärung keine zweite Reservierung, Bestätigung oder Zahlungsaufforderung auslösen. Bei Geld ohne passende Buchung Eingang separat sichern und Zuordnung prüfen. |
| Umbuchung oder Storno | Gastwunsch und Eingang dokumentieren. Die bei Buchung vereinbarten Bedingungen heranziehen. Bei Umbuchung neue Belegung und Preis abstimmen. Erst nach Freigabe den bestehenden Eintrag in Smoobu ändern. Kalender, Bestätigung, Zahlungsstand und ggf. Erstattung separat kontrollieren. |

**Aktuelle Hausregel für den Neubau.** Überweisung nach Bestätigung. 50 € Anzahlung innerhalb von sieben Tagen, Rest spätestens 30 Tage vor Anreise. Liegt der Resttermin früher, ist bis dahin alles fällig. Bei höchstens 30 Tagen Vorlauf ist der Betrag sofort fällig. Storno bis einschließlich 30 Tage vor Anreise kostenlos, ab 29 Tagen und bei Nichtanreise 90 % des Aufenthalts einschließlich Extras ohne Kurabgabe, vorbehaltlich Ersparnissen, Wiedervermietung und Nachweis eines niedrigeren oder fehlenden Schadens. Für die noch bestehende Hausseite und frühere Verträge deren eigene Fassung prüfen. [Preise](Preise.md) und [rechtliche Prüfung](Recht.md).

## Geschützte Prüfung durch die technische Betreuung

Die [Kommandozeile](../scripts/operations.mjs) ist für eine zugriffsgeschützte Administrationssitzung auf dem Server bestimmt. Keine URL, kein eigener Web-Account für Iris. Nur vom passenden Releaseverzeichnis aus arbeiten. Das Werkzeug benötigt Node 24, `tsx` aus den Entwicklungsabhängigkeiten und die TypeScript-Quellen. Bei einem Betrieb nur mit Produktionsabhängigkeiten das geprüfte Verwaltungswerkzeug mit seinen Abhängigkeiten separat außerhalb der öffentlichen Dateien vorhalten. Umgebung und Rechte müssen auf dieselbe produktive Datenbank zeigen. Pfad und vorhandene Datei vor jedem ersten Zugriff prüfen. SQLite kann bei falschem Dateinamen eine leere Datenbank anlegen.

[.env.example](../.env.example) zeigt die Variablennamen. Das Werkzeug übernimmt die Serverumgebung und lädt selbst keine Datei mit Zugangsdaten. Zugangsdaten, IBAN, Tokens und Ergebnisse nur im geschützten Betrieb behandeln. Keine Geheimnisse in Kommandozeilen, Chat, Git, Bildschirmfotos oder öffentliche Logs kopieren. Die folgenden Befehle setzen den dafür autorisierten Kontozugriff voraus.

```powershell
node --import tsx scripts/operations.mjs audit
node --import tsx scripts/operations.mjs list
```

- **audit** liest Konto, Wohnungsnamen, IDs und Extras über die [Smoobu-Schnittstelle](../src/server/smoobu.ts). Benötigt `SMOOBU_API_KEY`, `SMOOBU_API_SECRET` und `SMOOBU_CUSTOMER_ID`. Ausgabe sind Prüfsumme, Anzahl der zugeordneten Wohnungen und Zahl der Zusatzleistungen. Die Prüfsumme deckt weder alle Kontoeinstellungen noch die tatsächliche Nachrichtenautomatik oder Kanalwirkung ab. Bei Abweichung die Ursache je Unterkunft prüfen. Niemals eine neue Prüfsumme ungeprüft übernehmen.
- **list** zeigt im lokalen Register bereits abgesendete Vorgänge mit UUID, Smoobu-Referenz, Wohnung und getrennten Zuständen. Angebote ohne Absenden fehlen absichtlich. Bei fehlender Smoobu-Referenz ist eine Anlage beim Anbieter immer noch möglich. Die angezeigte Liste ist keine aktuelle Kontorückfrage.
- **check** nur für eine tatsächlich vorhandene UUID aus der Liste ausführen. Beim Gast steht davor zusätzlich `HA-`. Ohne dieses Präfix und ohne das Angebotstoken eingeben.

```powershell
$vorgang = Read-Host 'UUID aus list ohne HA-'
if ($vorgang -match '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$') {
  node --import tsx scripts/operations.mjs check $vorgang
}
```

Der Abgleich liest beim Anbieter und **ändert den lokalen Stand**. Er legt keine weitere Reservierung an und versendet keine Nachricht. Er kann Zahlungsstatus, Historie, die zugeordnete Statistik sowie nach bestätigtem Storno die lokalen Nachtsperren aktualisieren. Danach `list` erneut prüfen. „Status prüfen“ im Gastbrowser liest für übermittelte, noch aktive Vorgänge ebenfalls beim Anbieter nach. Gleichzeitige Abfragen teilen sich im Prozess das Ergebnis. Die prozessübergreifende Prüfsperre läuft nach 60 Sekunden aus. Sie ist von den dauerhaften Nachtsperren getrennt. Bei check_failed=1 sind die gespeicherten Werte veraltet. Dem Gast wird ein ungeklärter Vorgang angezeigt. Bei einer Störung kann die letzte gespeicherte Zeile älter sein als das Ergebnis von `check`. Die Meldung „Kein bestätigter Abgleich“ oder ein technisch erfolgreicher Aufruf mit `pending` ist keine Freigabe. Dann Referenz und Eintrag direkt im Konto abgleichen.

| Feld | Bedeutung und Reaktion |
|---|---|
| `pending`, `review` | Fehlende Rückmeldung oder abweichende Daten. In Smoobu nach der Referenz in der Notiz und nach überschneidenden Aufenthalten suchen. Bei fehlender, doppelter oder veränderter Reservierung an die Betreuung geben. Keine Nachtsperre auf Verdacht löschen. |
| `confirmed` | Die Anbieterreservierung wurde passend zurückgelesen. Bezahlung und Versand sind eigene Prüfungen. |
| `cancelled`, `refund=check` | Storno passend zurückgelesen. Tatsächliche Freigabe in Smoobu und Portalen sowie mögliche Erstattung anhand des Kontoauszugs prüfen. Keine automatische Rückzahlung. |
| `open`, `partial`, `paid`, `unknown` | Offen, Anzahlung vermerkt, vollständig bezahlt oder ungeklärt gemäß Smoobu. Keine centgenaue Kontoabstimmung. Bei Teilzahlung außerhalb des Plans manuell abgleichen. |
| `none`, `sending`, `accepted`, `unclear` | Noch kein Versand, Versand begonnen, vom Anbieter angenommen oder unklare Rückmeldung. Annahme durch die API belegt keinen Posteingang. Bei `sending` oder `unclear` Nachrichtenverlauf und Empfänger prüfen. Kein automatischer Neuversand. |

**Sonderfall Bestätigung.** `resume-confirmation` kann eine echte Nachricht auslösen. Nur nach ausdrücklicher Versandfreigabe, erfolgreich abgeschlossenem Abgleich, passender Regelversion, geklärter Zahlungslage, Zustand `none` und geprüftem Verlauf ohne vorherige Bestätigung verwenden. Syntax im Administrationswerkzeug wie bei `check`, mit der Aktion `resume-confirmation`. Die Automatik im Smoobu-Konto darf dieselbe Nachricht nicht ebenfalls versenden. Bei geänderten Vertragsdaten oder einer Umbuchung weicht der Datensatz absichtlich vom ursprünglichen Angebot ab. Es gibt keinen allgemeinen Freigabe- oder Korrekturbefehl für solche Konflikte. Betreuung und Iris müssen den Fall dokumentiert klären.

## Umgebungen und Freigaben

| Umgebung | Zweck und Grenze |
|---|---|
| GitHub Pages | Statischer Export mit noindex. Kalender, Preisvergleich mit Standdatum und lokal vorbereitete Anfrage. Keine Reservierung, Zahlung oder direkte Inventarprüfung. |
| Lokale Lesevorschau | `PUBLIC_STAGING=true`, `INVENTORY=live`, `npm run preview` auf Port 4321. Aktuelle Hausdienste ohne eigenen Kontoschlüssel. Bei Verbindungsfehlern kann die Vorschau bekannte Prüfzeiträume als Testdaten kennzeichnen. Die Herkunft jeder Messung prüfen. Kein echter Abschluss. |
| Fester Testbestand | `npm run fixture` auf Port 4322 mit fachlicher Uhr vom 09.12.2026 und separaten SQLite-Dateien. Simulation bleibt im Prüfbestand. |
| Geschützte Vorabnahme | HTTPS, Zugangsschutz, eigene Datenverzeichnisse und keine Indexierung. Staging sperrt den echten Direktabschluss. Lokale Produktionsprüfungen fangen Anfragen ab. Sie ersetzen keinen freigegebenen Anbietertest. |
| Anfragemodus | `PUBLIC_STAGING=false`, `PUBLIC_DIRECT_BOOKING=false`, `INVENTORY=live`, passende `BOOKING_ORIGIN`. Kein Simulationsabschluss. Nur für Ausfälle oder Sonderanfragen. Kein Ersatz für die bestehende Hausseite. |
| Direktbetrieb | [Routenprüfung](../src/pages/api/direct.ts) und [Serverfreigaben](../src/server/direct.ts) müssen beide greifen. Beim Build `PUBLIC_STAGING=false` und `PUBLIC_DIRECT_BOOKING=true`, Laufzeit mit Livebestand. Eine sichtbare Schaltfläche genügt nicht. |

**Technische Voraussetzungen.** Die Laufzeit verlangt die exakte Herkunft `https://www.nordsee-buesum-fewo.de`. Für den echten Abgleich eine zugriffsgeschützte Zielkonfiguration unter passender Herkunft vorbereiten. Eine beliebige Testdomain funktioniert nicht automatisch. Keine Schutzprüfung für diesen Zweck abschalten. Der Server benötigt den verifizierten `SMOOBU_CONFIG_SHA256`, getrennt überprüfte Werte für `SMOOBU_CHANNEL_TYPE` und `SMOOBU_CHANNEL_ID`, die nachgewiesene Einheit der Verfügbarkeitsantwort in `SMOOBU_PRICE_UNIT`, Empfänger und gültige IBAN, die aktuelle `DIRECT_POLICY` sowie eine dauerhafte absolute `DIRECT_DB` außerhalb des Projekts. Das gilt auch für `list` und `check`. Nach einem Releasewechsel die Prüfbarkeit alter Vorgänge absichern. Zugangsdaten und Kontonummern bleiben serverseitig.

Der Schreibweg ist standardmäßig geschlossen. Erst nach Prüfung von Kanal, Tarif, Nebenkosten, Bankdaten und Kommunikationsregeln sowie der jeweiligen Freigabe dürfen `DIRECT_WRITE`, `DIRECT_ACCOUNT_VERIFIED`, `DIRECT_RELEASE` und `DIRECT_CONFIRMATION` für den konkreten Stand gesetzt werden. Die [Regelversion](../src/lib/policy.ts) muss übereinstimmen. Änderungen der Kontoprüfsumme oder des Grundpreises blockieren die Anlage. Ein unbekannter Kurabgabebetrag sperrt ein verbindliches Angebot. Ablaufzeit eines Angebots sind 15 Minuten. Unmittelbar vor Abschluss wird erneut geprüft.

**Separate Dienste.** `PUBLIC_CONTACT_FORM` steuert die Anzeige, `CONTACT_ENABLED` den tatsächlichen Versand über [Kontakt](../src/server/contact.ts). Das Zielpostfach ist iris_borck@mac.com. Die externe Zustellung muss noch belegt werden. Eine HTTP-Antwort beweist keinen Eingang. Für Google-Bewertungen braucht es `PUBLIC_GOOGLE_REVIEWS`, `GOOGLE_REVIEWS_ENABLED`, eine überprüfte Ortskennung und einen geschützten API-Schlüssel. Bis zur Freigabe bleibt der [externe Link](Inhalte.md). Buchung und Suche dürfen von keiner Statistik- oder Google-Freigabe abhängen.

## Release, Sicherung und Wiederanlauf

1. **Stand festhalten.** Vor dem Build Branch, Commit, lokale Abweichungen, Lockfile, Regelstand, freigegebene Konfiguration ohne Geheimnisse und Prüfberichte zusammenführen. Änderungen in einem getrennten Releaseverzeichnis prüfen. Node 24.15, npm 11 und passende Playwright-Browser verwenden. Die untenstehenden Prüfungen greifen nicht auf ein produktives Schreibkonto zu.
2. **Hosting abnehmen.** IONOS-Tarif mit dauerhaftem Node-Prozess, Dienstneustart, HTTPS, ausgehenden API-Verbindungen, persistentem Speicher, Backup und Wiederherstellung im tatsächlichen Konto nachweisen. Nur eine schreibende Instanz mit gemeinsamer lokaler SQLite-Datei einsetzen. Die lokale Nachtsperre schützt keine externen Buchungsportale. Unter eingeschränktem Dienstkonto hinter vertrauenswürdigem Proxy auf Loopback starten. Nur die vorgesehene Domain zulassen, eingehende Weiterleitungsheader am Proxy ersetzen, Größen- und Ratenlimits verwenden und `/api/*` nicht zwischenspeichern. Keine Anfrageinhalte, Schlüssel oder Tokens protokollieren. [Astro-Konfiguration](../astro.config.mjs) und [Startprüfung](../scripts/serve.mjs).
3. **Sichern.** Bisheriges Release, Vertragsfassung, Weiterleitungen, Domain-, DNS-, Proxy- und TLS-Konfiguration sichern. Vorgangsregister und separate Statistikdatenbank mit SQLite-konsistentem Backup sichern. Bei laufendem WAL-Betrieb genügt das Kopieren der Hauptdatei allein nicht. Geschützte Wiederherstellung außerhalb des Webroots ohne Außenversand testen. Nach Neustart Integrität, Belegungen, Historie, ausstehende Bestätigungen und Zahlungen vergleichen. Keine produktiven Daten in Testvorschauen übernehmen.
4. **Anbieterprobe.** Vorab Wohnung, Reisedaten, vollständigen Betrag, Empfänger, Kanal und Rückabwicklung festlegen. Erst nach ausdrücklichen Freigaben genau eine Reservierung auslösen. Smoobu-Referenz, Einzelpositionen, Nachricht, Posteingang, Zahlungsstatus, Ablehnung eines zweiten Versuchs und Sperre über weitere Vertriebskanäle kontrollieren. Storno und Erstattung nur soweit gesondert erlaubt. Nach Storno Freigabe aller Nächte und Abrechnung erneut prüfen.
5. **Wechsel.** Nur nach [Abnahme](Abnahme.md) und expliziter Freigabe umschalten. TLS, Startseite, alle sieben Wohnungen, Sprachen, Suche, Kontakt, Weiterleitungen, Fehlerseiten, Canonicals, hreflang, Robots und Sitemap sofort prüfen. Die ersten freigegebenen Vorgänge über Smoobu, Nachricht und Bankeingang bis zur Klärung begleiten.
6. **Rückkehr.** Bei Preisfehler, verlorenen Reisedaten, unerklärlicher Doppelbelegung oder unklarem Schreibausgang neue Reservierungen sperren. Gestartete Vorgänge und Nachtsperren erhalten. Vor Rückkehr zum alten Abschluss strittige Zeiträume im führenden Bestand abgleichen. Gesichertes Release und Routing wiederherstellen, HTTPS und bisherigen Buchungsweg erneut prüfen. Niemals eine alte Datenbank über neu entstandene Reservierungen spielen. Offene Vorgänge weiter über die passende Verwaltungsversion prüfen. Ursache, Maßnahmen und erneute Freigabe festhalten.

### Lokale Prüfungen ohne produktive Buchung

```powershell
npm ci
npm run check
npm test
npm run build
npm run e2e
node --import tsx scripts/verify-release.mjs
node --import tsx scripts/verify-release.mjs --direct
npm run build:pages
node scripts/check-pages.mjs
```

[Anfrageprüfung](pruefung/inquiry-release.json) und [Prüfung der Direktoberfläche](pruefung/direct-release.json) verwenden abgefangene Anfragen. [Öffentliche Lesebelege](Smoobu.md), [Preisprüfungen](Preise.md), [Gasttest](Smartphone-Test.md), [Reiseplanung](Reise.md), [Inhaltspflege](Inhalte.md) und [Wohnungen](Wohnungen.md) bleiben separate Nachweise.

## Nachweislich abgelehnte Reservierung

Eine ausdrücklich abgelehnte Neuanlage bleibt zunächst im Zustand `rejected` gesperrt. Iris prüft mit der HA-Referenz, Wohnung und Zeitraum im Smoobu-Konto, ob es wirklich keinen Eintrag, keine Nachricht und keine Zahlung gibt. Bei Zweifeln bleibt die Sperre bestehen. Der technische Betreiber kann ausschließlich nach ihrer konkreten Freigabe und dokumentierter Prüfung mit `node --import tsx scripts/operations.mjs close-rejection <UUID> verified-absent-and-unpaid:HA-<UUID>` die lokalen Nächte genau dieses Vorgangs lösen. Das erzeugt einen protokollierten Übergang auf `declined` und ändert keinen Anbieterbestand. Der Befehl überprüft die Erklärung des Bedieners nicht beim Anbieter. Er greift weder bei einer Zeitüberschreitung noch bei einer zugeordneten Reservierung. `pending`, `review` und fehlgeschlagene Abgleiche mit Iris abklären. Nach einem Tageswechsel vor dem Versand die Fristen und Stornokosten erneut prüfen und die Bestätigung kontrolliert im Anbieterpostfach abwickeln.

## Tagespreise und Wohnungsauswahl

Iris pflegt Preise und Sperren in Smoobu. Der eigene Server liest die Kalender und prüft Aufenthalte separat. Für einen freigegebenen statischen Export zuerst `npm run rates:refresh` ausführen. Der Abruf liest 18 Monate für jede der sieben Wohnungen und berücksichtigt die Wartezeit bei einer Drosselung. Danach `npm test`, `npm run build:pages` und `node scripts/check-pages.mjs` durchführen. Preisstand und zwei Aufenthalte pro Wohnung abgleichen. Erst nach Freigabe den geprüften Export aktualisieren. Kein automatischer Zeitplan oder neuer Dienst wurde eingerichtet. Die Übersichtspreise vor einer Terminauswahl beruhen auf demselben datierten Stand.
