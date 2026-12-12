# Wie Gäste das Haus über Suchmaschinen und KI finden

Stand 12. Dezember 2026. **Die bisherige Hausdomain ist auffindbar. Die neue GitHub-Ansicht ist absichtlich von der Indexierung ausgeschlossen.** Ob eine bestimmte KI das Haus empfehlen wird, ist offen. Die technische Prüfung misst keine Position und keine Zahl an Empfehlungen.

## Welche Seite heute sichtbar ist

Die [bisherige Hausdomain](https://www.nordsee-buesum-fewo.de/) erschien bei der Suche nach „Haus Aquamarin Büsum Iris Borck Ferienwohnungen Perlebucht Hund“. Eine zweite, unmarkierte Suche nach Ferienwohnungen mit Hund, Terrasse und Erdgeschoss an der Perlebucht lieferte unter anderem [Saphir](https://www.nordsee-buesum-fewo.de/saphir) und [Rubin](https://www.nordsee-buesum-fewo.de/rubin). Das sind zwei Momentaufnahmen einer Websuche. In den einzelnen Assistenten wurden keine Konten verwendet und keine Empfehlungsquoten gemessen.

Die [Prüfung der zehn öffentlichen Seiten](pruefung/domain.json) über die [bisherige Sitemap](https://www.nordsee-buesum-fewo.de/sitemap.xml) ergab zehn erfolgreiche Antworten, jeweils eine Hauptüberschrift und keine erkannten noindex-Sperren. Nur auf der Startseite fanden sich strukturierte Daten. Keine Seite lieferte hreflang-Verweise. Die [Zugriffsregeln](https://www.nordsee-buesum-fewo.de/robots.txt) enthalten keine allgemeine Sperre. Das belegt keine tatsächlich erfolgte Aufnahme aller URLs in einen Suchindex.

## Was der Neubau verbessert

- Die [Serverprüfung](pruefung/seo-release.json) umfasst 76 vorgerenderte HTML-Seiten, darunter 72 indexierbare Seiten mit individuellen Suchangaben und vier nicht indexierbare Buchungsseiten. Sie prüft 380 Sprachverweise einschließlich x-default, 72 JSON-LD-Datensätze, 2.164 interne Verweise, 73 Bildziele, 152 Weiterleitungen und zwölf alte Sprungziele.
- Alle sieben Wohnungen haben eindeutige Namen, Adressen, Fotos mit Beschriftungen, Flächen, Schlafzimmer, Kapazitäten, die Hunderegel und eine stabile Zuordnung zum selben Haus. Die Übersicht listet alle sieben Objekte auf. Das Gastgeberprofil beschreibt Iris und verknüpft ihren Kontakt mit dem Haus. Preise mit unsicherer Verfügbarkeit und Bewertungen ohne verifizierte Quelle werden nicht als verbindliche Angebote oder Sterne ausgezeichnet.
- Die Produktionsfassung sperrt die API für allgemeine Crawler. Die öffentlichen Inhaltsseiten sind vom Server als HTML lesbar. Die GitHub-Vorschau bleibt auf jeder Seite mit noindex geschützt. Ihre robots.txt liegt in einem Unterverzeichnis und ist deshalb keine wirksame Sperre für den gesamten GitHub-Host.
- Der Name, die Kapazität, die Preise ab fünf Nächten und die Merkmale der Kacheln stehen schon im HTML. Ein Bot muss keine Kalendertage anklicken, um die Wohnungen zu unterscheiden. Die datierten Grundpreise bleiben von einem aktuellen Angebot getrennt.

## Voraussetzungen je Dienst

| Dienst | Maßnahme und Nachweis |
|---|---|
| ChatGPT | OAI-SearchBot für die öffentlichen Seiten zulassen. Der Suchzugriff ist unabhängig von der Entscheidung über Modelltraining. [OpenAI-Crawler](https://developers.openai.com/api/docs/bots) |
| Claude | Claude-SearchBot für die Suche und Claude-User für nutzerveranlasste Abrufe auf den öffentlichen Seiten erreichbar halten. [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Google und Gemini | Indexierbares, hilfreiches HTML, korrekte Vorschauen und konsistente lokale Daten sichern. Für Gemini Apps die getrennten Auswirkungen von Google-Extended auf Grounding und Modelltraining beachten. Es wurde keine gesonderte Trainingsfreigabe gesetzt. [Google Suche](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) und [Google-Extended](https://developers.google.com/crawling/docs/google-extended) |
| Grok | Die dokumentierte [Websuche](https://docs.x.ai/developers/tools/web-search) kann Webinhalte abrufen. Dafür werden stabile öffentliche URLs und klare Fakten bereitgestellt. Aus der Dokumentation folgt keine Garantie auf Empfehlungen oder ein bestimmtes Ranking. |

## Nach dem freigegebenen Domainwechsel

1. **Technische Betreuung** prüft HTTPS, Canonicals, Weiterleitungen der zehn bestehenden URLs, robots.txt und sitemap.xml öffentlich. In der Google Search Console und bei Bing die Domain verifizieren, Sitemap einreichen und die sieben Wohnungsseiten, die Startseite und das Gastgeberprofil testen. Anhand der Zugriffsprotokolle prüfen, ob der Hoster oder ein vorgelagerter Filter legitime Suchdienste blockiert. Aktuell fehlen die Konto- und Hostingzugänge.
2. **Iris** gleicht Name, Anschrift, Telefon, Website und Fotos auf Google, bei der örtlichen Tourismusorganisation und in Buchungsprofilen ab. Die sieben Einheiten sachlich voneinander unterscheiden. Verifizierte Rezensionen nur über eine zugelassene Quelle veröffentlichen. Die Freischaltung für [Google Ferienunterkünfte](https://developers.google.com/search/docs/appearance/structured-data/vacation-rental) separat mit dem Buchungsanbieter bzw. Hotel Center klären. Der normale Suchindex und die Ferienunterkunftssuche haben unterschiedliche Voraussetzungen.
3. **Nach dem Start** vier Wochen lang dieselben Fragen mit Ort, Datum, Sprache und aktiviertem Webzugriff protokollieren. Beispiele sind „Welche Wohnung in Büsum hat eine Terrasse im Erdgeschoss und erlaubt Hunde?“, „Welche Wohnung an der Perlebucht hat Platz für fünf Gäste?“ und „Was kostet ein Aufenthalt mit zwei Hunden?“. Je Dienst Nennung, Quellenlink, sachliche Fehler und Aktualität getrennt festhalten. Über Suchanfragen, Klicks und anonyme abgeschlossene Vorgänge berichten, sobald freigegebene Messdaten vorliegen.

## Reproduzieren

`node scripts/domain-audit.mjs` liest die Bestandsdomain. `node scripts/seo.mjs http://127.0.0.1:4336 --public` prüft die lokal laufende Serverfassung. Das Protokoll dokumentiert den geprüften Build. Ein bestandener lokaler Test ersetzt die Kontrolle nach dem Domainwechsel nicht.
