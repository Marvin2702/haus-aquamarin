# Smoobu im Haus Aquamarin

**Prüfstand 12.12.2026, 18:58 Uhr MEZ. Keine Freigabe für eine Übergabe an das Buchungsformular.** Die Suche des Anbieters überträgt für zwei Erwachsene die Wohnung, die Reisedaten und den passenden Grundpreis. Der zweite Hund kostet für jede der sieben Wohnungen 23 € zu viel. Bei kurzen Reisen fehlen 85 €, solange der Gast die Gebühr nicht selbst hinzufügt. Die bisherige Website bleibt in Betrieb, bis der neue Abschluss nachweislich funktioniert.

[Messwerte in Cent](pruefung/smoobu/result.json) · [Prüfskript](../scripts/smoobu-check.mjs) · [Originalseite](https://www.nordsee-buesum-fewo.de/) · [Bestehende Buchungsseite von Smoobu](https://booking.smoobu.com/9A40536)

## Was ist belegt?

Chromium mit 390 × 844 CSS-Pixeln, deutscher Sprache und Berliner Zeitzone. Öffentliche Suche im eingebetteten Smoobu-Formular der Originalseite. Zuerst Saphir und Rubin, danach die weiteren Wohnungen. Zehn Suchreisen, 34 Preisstände. Alle 34 sichtbaren Beträge und die zugehörigen Datums- und Gästewerte stimmten mit der jeweils über die Oberfläche ausgelösten Smoobu-Antwort überein. Das bedeutet noch keine Übereinstimmung mit den Hausregeln. Der frühere 403 beim direkten Aufruf einer einzelnen Buchungsadresse belegt keine allgemeine Unerreichbarkeit der offiziellen Einbettung.

**Reise vom 18. bis 23. Januar 2027, zwei Erwachsene, eigene Wäsche.** Jeweils Euro für Unterkunft und gewählte Leistungen, ohne die laut [Hausseite](https://www.nordsee-buesum-fewo.de/apartments) separat fällige Kurabgabe. Das Prüfprotokoll weist für den verwendeten Regelstand `HA-2026-12-12.2` einen offenen Kurabgabentarif aus. Keiner dieser Beträge ist ein vollständiger Reisepreis.

| Wohnung | Smoobu-ID | Personen im Formular | Grundpreis Hausdienst und Smoobu | 1 Hund | 2 Hunde laut Haus | 2 Hunde bei Smoobu |
|---|---:|---:|---:|---:|---:|---:|
| [Saphir](https://www.nordsee-buesum-fewo.de/saphir) | 133655 | 1–4 | 600 | [646](pruefung/smoobu/saphir-5-oneDog.png) | 669 | [692](pruefung/smoobu/saphir-5-twoDogs.png) |
| [Rubin](https://www.nordsee-buesum-fewo.de/rubin) | 133683 | 1–4 | 460 | 506 | 529 | 552 |
| [Opal](https://www.nordsee-buesum-fewo.de/opal) | 133658 | 1–4 | 375 | 421 | 444 | 467 |
| [Türkis](https://www.nordsee-buesum-fewo.de/tuerkis) | 133656 | 1–4 | 600 | 646 | 669 | 692 |
| [Topas](https://www.nordsee-buesum-fewo.de/topas) | 133657 | 1–5 | 450 | 496 | 519 | 542 |
| [Bernstein](https://www.nordsee-buesum-fewo.de/bernstein) | 133660 | 1–2 | 345 | 391 | 414 | 437 |
| [Smaragd](https://www.nordsee-buesum-fewo.de/smaragd) | 133659 | 1–2 | 345 | 391 | 414 | 437 |

Der [Hausdienst](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-01-18&departure=2027-01-23&guests=2) liefert den Grundpreis. Die [FAQ des Hauses](https://www.nordsee-buesum-fewo.de/) nennen 46 € für den ersten und 23 € für den zweiten Hund. Das Formular rechnet mit zweimal 46 €. Die Obergrenze des sichtbaren Mengenfelds beträgt zwei Hunde. Daraus lässt sich keine Hausregel für weitere Hunde ableiten.

**Kurzreise ab 18. Januar mit einem Hund.** Smoobu zeigt den Zuschlag als optionale Leistung, Auswahl 0 oder 1, Anfangswert 0. Die [Abfrage für drei Nächte](https://api.nordsee-buesum-fewo.de/availability?arrival=2027-01-18&departure=2027-01-21&guests=2) erlaubte Rubin und Türkis. Bei den übrigen fünf Wohnungen meldete der Hausdienst für diese Anfrage mindestens fünf Nächte.

| Wohnung | Nächte | Basis | Nach Wahl eines Hundes | Nach manueller Wahl der 85 € | Soll vor Kurabgabe |
|---|---:|---:|---:|---:|---:|
| Rubin | 3 | 276 € | [322 €](pruefung/smoobu/rubin-3-oneDog.png) | [407 €](pruefung/smoobu/rubin-3-shortAdded.png) | 407 € |
| Rubin | 4 | 368 € | 414 € | 499 € | 499 € |
| Türkis | 3 | 360 € | 406 € | 491 € | 491 € |

Der ältere Befund vom 09.12. in den mitgelieferten Marvin-Aufzeichnungen und der [API-Anleitung](../Haus-Aquamarin_API-Anleitung.html) betraf Saphir im Dezember. Die obigen Fälle sind neue öffentliche Leseprüfungen. Keine der historischen Reisen wurde als aktuelle Verfügbarkeit behandelt.

## Übergabe und Felder

- Die [offizielle Einbauanleitung](https://support.smoobu.com/hc/de/articles/360010836700-Wie-baue-ich-das-Buchungssystem-in-meine-Webseite-ein) erklärt den Link mit `apartmentId`. Die [erweiterte Anleitung](https://support.smoobu.com/hc/en-us/articles/360015377680-Advanced-ways-to-embed-your-Booking-Engine) beschreibt Gruppenfilter und Links zu eigenen Detailseiten. Für die Weitergabe einer kompletten extern berechneten Reise einschließlich Extras und Preis gibt es dort keinen dokumentierten Vertrag.
- Ein direkter Wohnungslink mit nur der ID öffnete bei Saphir und Rubin das Formular zunächst für **eine Person**. Die Anbieter-Gesamtsuche auf der Startseite erzeugte dagegen selbst Links mit `apartmentId`, `arrivalDate`, `departureDate`, `adults`, `children` und `loadForCurrentDate`. Ausschließlich diese tatsächlich angezeigten Ergebnislinks wurden für den Übergabetest geöffnet. Keine selbst konstruierten Reiselinks. Der Grundpreis wird am Ziel neu ermittelt. Es gibt keinen verbindlich übertragenen Preis.
- Zielkontrolle über sichtbaren Wohnungstitel, Datumsfelder, Personenzahl, Preisübersicht sowie Anbieterantwort mit Wohnungs-ID, Währung und Einzelposten. Der Personenzähler ist ein gemeinsames Feld, ohne sichtbare Altersgruppen oder gesonderten Kleinkinderzähler. Die Existenz des Feldnamens `children` im Ergebnislink ersetzt keinen altersbezogenen Test. Die bei allen Wohnungen angebotenen Extras beginnen bei null. Für Ermäßigungen und Befreiungen gab es im Formular keine eigene Eingabe.
- Bei Saphir stiegen die Kosten im Fünf-Nächte-Test mit zwei Hunden nach jeder zusätzlich gewählten Einheit nacheinander um 12 € für Wäsche, 9 € für Handtücher, 5 € für das Reisebett und 5 € für den Hochstuhl. Sichtbare Höchstmengen aller sieben Wohnungen waren je fünf Wäsche- und Handtuchpakete sowie je ein Bett und Stuhl. Der frühere Projektwert von acht Handtuchpaketen ist nicht über dieses Formular abbildbar. In den geprüften Preisen erschien kein gesonderter Reinigungsposten. Ob die Reinigung im Grundpreis steckt, muss der Kontovergleich klären.
- Sichtbar als Pflichtfelder markiert waren bei Saphir und Rubin Vorname, Nachname, E-Mail und Telefonnummer. Weitere sichtbare Felder umfassten Straße, Postleitzahl, Ort, Land, Nachricht, Gutschein, Zahlart und die Zustimmung zu AGB und Datenschutz. Keine Eingabe von Kontaktdaten, keine Zustimmung und keine Buchung ausgelöst. Die tatsächlich serverseitig verbindlichen Felder sind über diesen Lesezugriff nicht prüfbar.
- Sprachprobe am öffentlichen Saphir-Widget mit je eigenem Browserkontext. Die Suchschaltfläche hieß auf Deutsch „Suche“, auf Englisch „Search“, auf Niederländisch „zoek“ und bei dänischer Browsersprache ebenfalls „Search“. Der Kurzreisezuschlag blieb in allen vier Fällen deutsch. Laut [Smoobu zur Formularsprache](https://support.smoobu.com/hc/de/articles/38213700681746-In-welcher-Sprache-sehen-G%C3%A4ste-das-Buchungsformular) werden eigene Texte nicht automatisch übersetzt.

## Zahlung, Kontakt und Vertragsstand der Originalseite

| Stand am 12.12.2026 | Ergebnis |
|---|---|
| [FAQ der Originalseite](https://www.nordsee-buesum-fewo.de/) und [AGB §§ 2, 4 und 5](https://www.nordsee-buesum-fewo.de/ueber-mich#AGBundBuchungsbedingungen) | Die FAQ nennen Überweisung. Nach Bestätigung binnen sieben Tagen 50 € Anzahlung, Rest spätestens 30 Tage vor Anreise, kurzfristig der volle Betrag sofort. Die noch veröffentlichten 50 % Storno an Tag 29 bis 15 weichen von der neuen Hausfreigabe ab. Die neue Regel nicht auf alte Verträge übertragen. |
| [Datenschutzhinweise Nr. 6](https://www.nordsee-buesum-fewo.de/ueber-mich#Datenschutzerklaerung) und [Ablauf](https://www.nordsee-buesum-fewo.de/apartments) | In der Regel Überweisung. Beschrieben sind eine Nachricht mit Link und anschließend Bestätigung bzw. Rechnung. Der tatsächliche Versand wurde nicht ausgelöst. |
| Sichtbares letztes Formular nach Preisauswahl | Bei allen zehn Zielansichten war [Rechnung](pruefung/smoobu/rechnung.png) vorausgewählt. Das Auswahlfeld bot außerdem CreditCard, SEPA debit und Klarna als nicht deaktivierte Optionen. Die Schaltfläche lautete „Verfügbar - Jetzt buchen!“. [Rechtliche Prüfpunkte](Recht.md). |
| Abrechnung und Konto | Keine Zahlart transaktional getestet. Kein Nachweis zu Zahlbetrag nach Eingabe der Kontaktdaten, Eignung des Gastes, Stripe-Verbindung, Empfängerkonto, Verwendungszweck, Fälligkeit, Zahlungseingang oder Rückerstattung. [Smoobu erklärt](https://support.smoobu.com/hc/de/articles/360013554600-Welche-Zahlungsmethoden-kann-ich-anbieten) Rechnung als nachgelagerte Überweisung mit eigenem Zahlungseingangsabgleich. Für den neuen Abschluss ist nur Überweisung vorgesehen. |
| [Impressum](https://www.nordsee-buesum-fewo.de/ueber-mich#Impressum) | Iris Borck-Martin, Rehdamm 2, 25746 Heide, iris_borck@mac.com, 0481 / 2040 oder 0172 / 7952082, USt-IdNr. DE340109304. Die Hausanschrift in Büsum ist eine andere. Die öffentliche E-Mail-Adresse bestätigt weder Weiterleitung noch Posteingang. |

## Kontoprüfung vor einer Freigabe

1. Im Smoobu-Konto je Wohnung den veröffentlichten Einbettungscode, Zahlarten, Zahlungsplan, Personengruppen, Reinigung, Mindestaufenthalte, Fristen, Währungen und automatische Nachrichten sichern und mit den [Buchungseinstellungen](https://support.smoobu.com/hc/en-us/articles/360003157159-How-do-I-set-up-my-Booking-Engine) vergleichen. Keine produktive Änderung während der Prüfung.
2. **85 € nur für eine bis vier Nächte.** Die [Dokumentation zu Extras](https://support.smoobu.com/hc/de/articles/360009612120-Zusatzoptionen-und-Extras-f%C3%BCr-deine-G%C3%A4ste-anbieten) beschreibt Pflichtoptionen für jede Buchung der zugeordneten Wohnung. Ein pauschaler Wechsel auf „Pflichtfeld“ belastete auch längere Aufenthalte. Der [automatische Langzeitrabatt](https://support.smoobu.com/hc/de/articles/360013796919-Wie-gebe-ich-einen-automatischen-Rabatt-f%C3%BCr-l%C3%A4ngere-Aufenthalte) ist als Prozentsatz beschrieben. Damit lässt sich bei variierenden Grundpreisen kein gleichbleibender Ausgleich von 85 € belegen.
3. **Hunde und Extras.** Eine Staffelung 46 € und je weitere 23 € samt Abhängigkeit von der ersten Einheit ist nicht durch ein einziges sichtbares Mengenfeld zu 46 € belegt. Zwei unabhängig wählbare Positionen ließen die billigere Position allein zu. Keine solche Änderung ohne nachgewiesene Mengenlogik. Dieselben Positionen dürfen auch bei Kontowechseln nur einmal im Aufenthalt auftauchen.
4. **Entscheidung.** Für den Neubau nur den eigenen serverseitigen Abschluss mit Smoobu als führendem Bestand weiterverfolgen. Für die öffentliche Freigabe fehlen Kontodaten und der zugelassene kontrollierte Test einschließlich Preispositionen, Rücklesen, Einzelbestätigung, Kalender, konkurrierendem Kanal, Zahlungsstatus und Rückabwicklung. Nach [Smoobus Testanleitung](https://support.smoobu.com/hc/de/articles/360021211020-Wie-mache-ich-eine-Testbuchung) ist selbst eine Rechnungstestbuchung ein Kalendereintrag und kann Nachrichten auslösen. Es gibt dort keinen Karten-Testmodus. Keine Stornierung löst von sich aus eine Erstattung aus. Eine Testfahrt mit dem neuen API-Abschluss muss dessen eigene Nebenwirkungen gesondert nachweisen.

## Reproduktion

Vom Projektstamm mit Node 24, den installierten Projektabhängigkeiten und Playwright Chromium ausführen. Die öffentliche Originalseite mit Smoobu-Gesamtsuche muss noch aktiv sein. Die Erhebung ist kein CI-Test und darf nicht als Lasttest laufen.

```powershell
node --import tsx scripts/smoobu-check.mjs 2027-01-18
```

Ein anderes künftiges Anreisedatum innerhalb eines Jahres ist möglich. Der Lauf liest drei, vier und fünf Nächte. Eine abweichende Verfügbarkeit kann den Vergleich verhindern. Die Ausgabe landet jeweils unter `.work/smoobu-<Zeitstempel>/`. Exitcode 1 kennzeichnet Abweichungen oder einen fehlenden vollständigen Vergleich, 2 einen unvollständigen Prüflauf. Am 12.12.2026 ergab der vollständige Lauf erwartungsgemäß 1. Kein Exitcode erteilt eine Buchungsfreigabe.

Alle Nicht-Leseanfragen wurden im Prüfkontext blockiert. Keine Wiederverwendung privater Endpunkte, Zahlungsdaten, Gastdaten, Cookies oder vollständiger Anbieterantworten im Bericht. Screenshots zeigen allein den relevanten Preisbereich bzw. die vorausgewählte Zahlart. Anbieter- und Hausquellen abgerufen am 12.12.2026.
