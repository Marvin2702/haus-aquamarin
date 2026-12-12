# Pflege, Veröffentlichung und Rückkehr

## Wo Iris Änderungen vornimmt

| Aufgabe | Zuständige Stelle | Prüfung danach |
|---|---|---|
| Saisonpreise, Mindestaufenthalte, Belegungen und Sperrzeiten | Im Smoobu-Konto je Wohnung. Das Haus liest den gesamten Aufenthalt über IONOS. | Mit zwei Erwachsenen und danach mit einer Familie im echten Kalender prüfen. Nie die historischen Beträge in `fixtures.ts` als Verkaufspreise eintragen. |
| Zuschläge und Wäsche | [extrasCents und Mengen](../src/lib/contract.ts), [Preisregeln](../src/server/pricing.ts) und [Wortlaut in vier Sprachen](../src/data/info.ts). Vorher mit der Smoobu-Konfiguration abgleichen. | Pro Position muss klar sein, ob Smoobu sie bereits enthält. Regelversion erhöhen und Kurzreise sowie fünf Nächte neu prüfen. |
| Kurabgabe, Zahlungsplan und Storno | [Preisregeln](../src/server/pricing.ts), [Bedingungen und FAQ](../src/data/info.ts) und [Buchungsoberfläche](../src/lib/strings.ts). | Die geltende Satzung und die zum Buchungszeitpunkt einbezogenen AGB ablegen. Datum, Tageszahl, Bemessungsgrundlage und Betrag am letzten Schritt prüfen. |
| Wohnungsbeschreibungen, Betten, Zugang, Balkon | [homes.ts](../src/data/homes.ts) für Texte, [contract.ts](../src/lib/contract.ts) für Namen, Plätze und IDs. | Alle vier Übersetzungen derselben Wohnung gemeinsam ändern. Keine nicht belegten Ausblicke oder pauschale Barrierefreiheit versprechen. |
| Fotos und Reihenfolge | [Bildpflege](Wohnungen.md) und [photos.mjs](../scripts/photos.mjs). Erstes Foto ist Titelbild. Die Varianten liegen unter `public/photos`. | Im Smartphone-Ausschnitt, in der Galerie und im Querformat prüfen. Nutzungsrechte, Datum und Aufnahmeort mit den Originaldateien archivieren. |
| Startseite, Kontakt, Ratgeber | [Coast](../src/components/Coast.astro), [Host](../src/components/Host.astro), [Contact](../src/components/Contact.astro), [Footer](../src/components/Footer.astro), [Infoseiten](../src/data/info.ts) und [Sprachtexte](../src/lib/strings.ts). | Telefonnummer und beide möglichen Postfächer mit Iris klären. Routenlink, Fußwege, Gästezitate und Anbieterlinks regelmäßig kontrollieren. |

Es gibt kein zusätzliches Redaktionssystem. Iris kann den Bestand in Smoobu selbst pflegen. Bei Quelltextänderungen unterstützt die technische Betreuung und legt die Vorschau zur Abnahme vor. Fotos von Iris und Mia und das Hauszeichen kommen aus Marvins Projekt. Panorama der Familienlagune und Außenansicht stammen aus Iris’ Bildverzeichnis.

## Umgebungen

[.env.example](../.env.example) enthält ausschließlich nicht geheime Vorgaben. Die Anwendung benötigt für die bestehenden Hausdienste keinen Smoobu-Schlüssel. Zugangsdaten ausschließlich im geschützten Serverspeicher behandeln. Die Anwendung liefert keine `.work`-Ordner, Testdatenbanken, Originalbriefe oder Quelltexte als statische Dateien aus.

- **Vorschau mit aktuellen Preisen** läuft mit `PUBLIC_STAGING=true` und `INVENTORY=live`. Verfügbarkeit und Grundpreis sind aktuelle Lesedaten. Zuschläge, Storno und Einzug bleiben vorläufig. Nur bei Verbindungsfehlern gibt es für bekannte Zeiträume klar gekennzeichnete Testwerte. Der finale Abgleich mischt keine Quellen.
- **Feste Testvorschau** über `npm run fixture` auf Port 4322. Sie verwendet einen getrennten SQLite-Bestand und eine feste fachliche Uhr. Die Bestätigung gilt ausschließlich im Simulator. Die geprüften Zustände, Sperren, Einheiten und Messregeln stehen in [Preise.md](Preise.md).
- **Öffentlicher Anfragemodus** verlangt beim Build und beim Start `PUBLIC_STAGING=false`. Zusätzlich `INVENTORY=live`, `BOOKING_ORIGIN=https://www.nordsee-buesum-fewo.de`, `CONTACT_ENABLED=false`, `PUBLIC_CONTACT_FORM=false`. Gäste bekommen die Auswahl zum Übermitteln per E-Mail oder Telefon angezeigt. Die Simulationsrouten sind gesperrt. Es gibt keinen Schalter, der einen echten Reservierungs- oder Zahlungsvorgang auslöst.
- **Kontaktversand** erst nach gesonderter Freigabe und positivem Test aktivieren. Vorher Produktionsursprung am IONOS-Dienst zulassen, Formularannahme, Begrenzungen und Postfachzustellung verifizieren. Zum Einblenden des Formulars ist der Build-Schalter `PUBLIC_CONTACT_FORM=true` nötig. Den externen Versand erlaubt zusätzlich nur die Servervariable `CONTACT_ENABLED=true` mit der vorgesehenen HTTPS-Adresse. Bei HTTP 200 ohne `accepted:true` bleibt der Versand unbestätigt.

## Veröffentlichung vorbereiten

1. Die in der [Abnahme](Abnahme.md) aufgeführten fachlichen und technischen Lücken schließen. Produktivumstellung braucht eine eigene Entscheidung. Vorhandene DNS-Einträge, Hostingkonfiguration, TLS, aktuelle Seiten, SEO-Weiterleitungen und die verlinkte Fassung der Bedingungen sichern. Ansprechpartner, Rückkehrfenster und vorherige Zieladresse dokumentieren.
2. Versioniertes Release in einem separaten, geschützten Verzeichnis erstellen. Node 24.15 und `npm ci`, `npm run check`, `npm test`, `npm run build` verwenden. Der Postbuild prüft die Indexregeln und ergänzt den Headerplan für den festgeschriebenen Node-Adapter. Bei dessen Versionswechsel Headerprüfung wiederholen. Auf dem Zielsystem Anwendung, Build und Produktionsabhängigkeiten bereitstellen. [Node-Adapter im Standalone-Modus](https://docs.astro.build/en/guides/integrations-guide/node/). GitHub Pages allein führt die Serverrouten nicht aus.
3. Den Node-Prozess als eingeschränktes Dienstkonto auf Loopback hinter HTTPS betreiben. Ein einzelner Server mit lokalem, dauerhaftem Speicher für SQLite ist die geprüfte Architektur. Datenverzeichnis außerhalb des Webroots mit begrenzten Zugriffsrechten und eigener Sicherung. Pro Umgebung eigene Datenbank. Keine horizontale Skalierung mit unkoordinierten lokalen Sperren. Kein Caching für `/api/*`. Bei Produktivstart ohne Playwright-Server ausschließlich `npm run preview` mit den vorgesehenen Laufzeitvariablen nutzen.
4. Am vertrauenswürdigen Proxy eingehende Weiterleitungsheader verwerfen und Host, HTTPS-Protokoll sowie Clientadresse korrekt setzen. Nur die vorgesehene Domain zulassen. Bodygröße beschränken, Kontakt- und Suchanfragen begrenzen, keine Anfrageinhalte oder Tokens protokollieren. Die Produktivdomain und die beiden lokalen Hostnamen stehen in [astro.config.mjs](../astro.config.mjs). Eine eigene Vorschau-Domain separat freigeben, Zugang schützen und `noindex` beibehalten.
5. Alte Pfade mit [redirects.json](../src/data/redirects.json) und der aktuellen Sitemap vergleichen. Bei Bedarf weitere Pfade aus den freigegebenen Zugriffsprotokollen ergänzen. Vor dem Umschalten unter kontrollierter Adresse alle Tests wiederholen. Die lokale Vorprüfung des öffentlichen Modus ist unten reproduzierbar. Live-Tests von Nachrichten, Buchungen, Zahlung, Bestätigung und Rückabwicklung erfordern Freigaben.
6. Erst nach Freigabe den Proxy auf das neue Release umstellen. TLS, Startseite, alle sieben Wohnungen, Suche, Kontakt, Canonical, Sprachwechsel, 301-Ziele, 404, Robots und Sitemap sofort prüfen. Die Sitemap erst nach erfolgreicher Kontrolle bei der Search Console einreichen. Bei fehlender Attribution Suchereignisse und bestätigte Buchungen getrennt berichten. Ein Klick gilt niemals als Buchung.

## Lokale Prüfung des öffentlichen Modus

In einem separaten lokalen Buildverzeichnis oder nach Stoppen der Testvorschauen ausführen. Die folgenden Werte gelten nur für diesen PowerShell-Prozess. Die offizielle Preisabfrage kann sich mit dem Bestand ändern.

```powershell
$env:PUBLIC_STAGING = 'false'
$env:INVENTORY = 'live'
$env:CONTACT_ENABLED = 'false'
$env:PUBLIC_CONTACT_FORM = 'false'
$env:BOOKING_ORIGIN = 'http://127.0.0.1:4336'
$env:HOST = '127.0.0.1'
$env:PORT = '4336'
npm run build
npm run preview
```

In einem zweiten Terminal `node scripts/seo.mjs http://127.0.0.1:4336 --public` und `node scripts/public-check.mjs http://127.0.0.1:4336` starten. Das zweite Skript prüft den hinterlegten Märzzeitraum, solange er in der Zukunft liegt. Für einen späteren Test ein aktuell verfügbares, nachgeprüftes Reisedatum einsetzen. Nach Ende dieser Prüfung in einer neuen Shell wieder mit Vorschauwerten bauen.

## Rückkehrplan

Bei falschen Preisen, Verlust der Reisedaten, ungeklärtem Buchungsstatus, falscher Indexierung oder längerem Ausfall die Freigabe stoppen. Vorheriges Release über Proxy bzw. gesicherte DNS-Zuordnung wiederherstellen. Neue Kontaktweiterleitung und eingehende Schreibvorgänge deaktiviert lassen. Datenbanken und Vorgangsstatus erhalten. Vor erneuten Versuchen unklare Vorgänge anhand der Vorgangsnummer abgleichen. Keine automatische Wiederholung, Stornierung oder doppelte Nachricht. Alte Domain, Buchungsstrecke, TLS und Erreichbarkeit erneut prüfen. Verantwortliche informieren, Ursache und Testnachweis vor dem nächsten Wechsel dokumentieren.
