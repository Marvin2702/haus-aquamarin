# Haus Aquamarin · Büsum

**[Öffentliche Designvorschau auf GitHub Pages](https://marvin2702.github.io/haus-aquamarin/)** · [Checkliste für den Wechsel auf die Hausdomain](docs/Startfreigabe.md)

In der Designvorschau öffnet „Beispiel testen“ den Zeitraum 15. bis 20. März 2027 für zwei Gäste. Damit lassen sich die sieben Wohnungen vergleichen. Suche, Kalender und Buchungsablauf nutzen aufgezeichnete Beispieldaten im Browser. Die Seite verschickt keine Nachrichten und löst keine Reservierungen oder Zahlungen aus. Telefon, WhatsApp und E-Mail führen zu echten Kontakten.

Mit `npm run build:pages` entsteht der separate Export unter `.work/pages/client/`. Mit `node scripts/check-pages.mjs` lokal in Chromium prüfen. Nur den Inhalt dieses Ordners einschließlich `.nojekyll` im Branch `gh-pages` veröffentlichen. Nach erfolgreicher Bereitstellung mit `node scripts/check-pages.mjs --public` die vier Sprachen am öffentlichen Link prüfen. Ein Push auf `main` ändert die öffentliche Vorschau nicht automatisch.

## Website mit Server

Astro mit Node-Server, vier Sprachen und sieben Ferienwohnungen. Die Standardvorschau liest Verfügbarkeiten und Aufenthaltspreise über IONOS. Der letzte Schritt ist eine isolierte Simulation. Sie erzeugt weder einen Vertrag noch eine Zahlung. Das Kontaktformular verschickt in der Vorschau keine E-Mails.

## Lokal starten

Im Ordner des Klons mit Node 24.15.0 und npm 11 ausführen. Für die Vorschau werden keine Zugangsdaten benötigt.

```powershell
npm ci
npm run check
npm test
npm run build
npm run preview
```

[Live-Lesevorschau öffnen](http://127.0.0.1:4321/). Für reproduzierbare Angebote in einem zweiten Terminal nach demselben Build `npm run fixture` ausführen und [Testvorschau öffnen](http://127.0.0.1:4322/). Die zweite Vorschau verwendet die aufgezeichneten Zeiträume aus [fixtures.ts](src/server/fixtures.ts) und die fachliche Uhr vom 09.12.2026. Nur der Ablauf des Angebotstokens richtet sich nach der echten Serverzeit. Unbekannte Testzeiträume werden nicht mit erfundenen Preisen gefüllt.

Für Entwicklung mit automatischem Neuladen `npm run dev` statt `npm run preview` nutzen. Bei Änderungen der Build-Variablen erneut bauen. [Beispielkonfiguration](.env.example) bei Bedarf lokal als `.env` anlegen. Diese Datei bleibt außerhalb von Git.

## Wiederholen und prüfen

```powershell
npx playwright install chromium firefox webkit
npm run e2e
node --import tsx scripts/photos.mjs --check
```

Die Browser-Suite startet ihre Server selbst auf Ports 4393 bis 4395. Jede Engine hat einen separaten Prüfbestand. Mit `npx playwright test --project=chromium` lässt sich ein Browser einzeln ausführen. Unter [Website checks](.github/workflows/check.yml) liegt der Linux-Lauf für alle drei Browser bereit. Er wurde nicht auf GitHub ausgelöst.

Die folgenden Befehle setzen eine laufende, frische Testvorschau auf Port 4322 voraus. Sie legen keine Reservierung an.

```powershell
node scripts/seo.mjs http://127.0.0.1:4322
node scripts/reflow.mjs --all
node scripts/gasttest.mjs
node scripts/evidence.mjs
```

`evidence.mjs` erneuert die Bildnachweise und den Laborbericht unter `docs/pruefung/`. Wer in der Testvorschau die Simulation abschließt, belegt die entsprechenden Nächte im lokalen Prüfbestand. Für eine frische Serie kann nach Beenden des Servers die eigene Datei `.data/fixture.sqlite` mitsamt eventuell vorhandenen WAL- und SHM-Dateien in einen Archivordner verschoben werden. Die automatisierten Playwright-Tests verwenden je Lauf neue Datenbanken.

## Unterlagen

- [Abnahme, Screenshots und offene Freigaben](docs/Abnahme.md)
- [Pflege, Wechsel auf die Domain und Rückkehr](docs/Betrieb.md)
- [Wohnungsdaten und Bildquellen](docs/Wohnungen.md) und [Inhalte, Quellen und Sprachen](docs/Inhalte.md)
- [Preise, Steuer, Simulation und Messung](docs/Preise.md)
- [Unabhängige Agentenprüfung](docs/Gasttest-Agent.md) und [Test mit fünf Gästen](docs/Smartphone-Test.md)

Der bisherige Webauftritt und beide Referenz-Repositories bleiben unverändert. Die zwei ursprünglichen Briefingdateien sind Quellunterlagen und werden nicht als öffentliche Website ausgeliefert.
