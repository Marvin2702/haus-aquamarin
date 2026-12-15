# Haus Aquamarin · Büsum

[Öffentliche Vorschau](https://marvin2702.github.io/haus-aquamarin/) · [Aktuelle Freigabe und offene Punkte](docs/Startfreigabe.md) · [Technisches Prüfprotokoll vom 12.12.2026](docs/Abnahme.md) · [Betrieb und Anleitung für Iris](docs/Betrieb.md)

## Drei getrennte Wege

- Die GitHub-Vorschau enthält alle sieben Wohnungen, Tagespreise mit Datum, Preisvergleich, Extras, Iris’ Profil und den Reiseführer. Der Einstieg „Jetzt buchen“ übernimmt die Reisedaten in die interne Übersicht und bereitet dort eine unverbindliche E-Mail-Anfrage vor. Eine Reservierung ist auf GitHub ausgeschlossen. [Preise](docs/Kalender.md) · [SEO und KI-Suche](docs/Sichtbarkeit.md).
- Die Node-Fassung liest die aktuelle Belegung und die Grundpreise serverseitig. Nach Auswahl der Reisedaten erscheinen die Kosten in den Kacheln. Bei unbekannter Kurabgabe bleibt nur die Anfrage. Der eigene verbindliche Abschluss ist vorbereitet und standardmäßig gesperrt. Der Nachweis im Smoobu-Konto fehlt.
- Ausschließlich die lokale Testfassung erlaubt einen simulierten Abschluss und arbeitet mit einer separaten Datenbank. Die fachliche Uhr bei festen Prüfdaten steht auf 09.12.2026.

## Lokal mit Node 24.15 und npm 11

```powershell
npm ci
npm run check
npm test
npm run build
npm run fixture
```

[Lokale Testfassung](http://127.0.0.1:4322/). Nach dem Standardbuild startet alternativ `npm run preview` die [lokale Lesevorschau mit simuliertem Abschluss](http://127.0.0.1:4321/). Für die Kundenansicht ohne Simulation in einer eigenen PowerShell im Projektordner ausführen, bei bereits belegtem Port vorher eine andere freie lokale Portnummer für beide Werte wählen.

```powershell
$env:PUBLIC_STAGING='false'
$env:PUBLIC_DIRECT_BOOKING='false'
$env:DIRECT_WRITE='disabled'
$env:PUBLIC_CONTACT_FORM='false'
$env:CONTACT_ENABLED='false'
$env:INVENTORY='live'
$env:HOST='127.0.0.1'
$env:PORT='4336'
$env:BOOKING_ORIGIN='http://127.0.0.1:4336'
npm run build
node scripts/serve.mjs
```

Diese [lokale Kundenansicht](http://127.0.0.1:4336/) nutzt den Hausdienst. Dafür ist eine Internetverbindung erforderlich. Nur auf dem Entwicklungsrechner starten. Keine vertraulichen Werte in Git oder öffentliche Build-Variablen schreiben. [Konfigurationsvorlage](.env.example). Nach Änderungen an Build-Variablen neu bauen.

## Prüfungen

In einer frischen Shell mit dem Standardbuild ausführen. Die Browser-Suite nutzt die Ports 4393 bis 4395 und eigene Prüfdatenbanken pro Lauf. [Website checks](.github/workflows/check.yml) ist für Linux auf main und in Pull Requests eingerichtet.

```powershell
npx playwright install chromium firefox webkit
npm run e2e
node --import tsx scripts/photos.mjs --check
node --import tsx scripts/verify-release.mjs --direct
node --import tsx scripts/verify-release.mjs
npm run build:pages
node scripts/check-pages.mjs
```

Bei einer frischen lokalen Testfassung auf Port 4322 zusätzlich `node scripts/seo.mjs`, `node scripts/reflow.mjs --all`, `node scripts/gasttest.mjs` und `node scripts/evidence.mjs` ausführen. Die Bildnachweise liegen in [docs/pruefung](docs/pruefung/). Für einen neuen Prüfbestand eine eigene Simulationsdatenbank verwenden. Bestehende Vorgänge erhalten.

## Veröffentlichung

Nur den Inhalt von `.work/pages/client/` einschließlich `.nojekyll` als eigenen Stand auf `gh-pages` veröffentlichen. Nach der Bereitstellung `node scripts/check-pages.mjs --public` ausführen. Ein Push auf main aktualisiert diese Fassung nicht. Der produktive Wechsel erfordert die [Startfreigabe](docs/Startfreigabe.md).

[Preise](docs/Preise.md) · [Anbieterabgleich](docs/Smoobu.md) · [Wohnungen](docs/Wohnungen.md) · [Reiseplanung](docs/Reise.md) · [Inhalte](docs/Inhalte.md) · [Rechtsquellen](docs/Recht.md) · [Gastprüfung](docs/Gasttest-Agent.md) · [Smartphone-Protokoll](docs/Smartphone-Test.md)
