# Leitlinienkompendium

App zum Nachschlagen eigener Leitlinien-Kurzfassungen: Übersicht nach Themen mit Notfallabläufen, je Leitlinie Kurzfassung, Fließschemata, Tabellen und Empfehlungen, Suche mit Synonymen. Kapitel lassen sich als gelesen markieren (bleibt auf dem Gerät). Offline nutzbar, installierbar auf dem Homebildschirm.

Das Repo enthält **keine Leitlinieninhalte**. Sie kommen als `leitlinien-inhalte.txt` über „.txt einfügen“ in die App und bleiben im Speicher des Geräts.

## Inhalte erzeugen

    node werkzeug/export.mjs <kompendium/index.html> <Zielordner außerhalb des Repos>

Erzeugt `leitlinien-inhalte.txt` und `leitlinien.json` (`stand`, `bytes`). Der Stand ist die Änderungszeit der Quelldatei.

## App ändern

Bei jeder Änderung in `sw.js` die Versionsnummer in `CACHE` erhöhen und in `index.html` einen Eintrag in `UPDATES` (Update-Historie) ergänzen. Neue oder geänderte Leitlinien kommen in `VERLAUF` im Datenblock der Kompendium-HTML: `[Datum, Text, [Kürzel]]`.

Neue Leitlinie: Kürzel in `THEMEN` in `index.html` eintragen, sonst steht sie in der Übersicht unter „Weitere“. `NOTFALL` legt die Notfallabläufe der Startseite fest.

Die Kompendium-HTML übernimmt Aufbau und Gestaltung aus der App, ihr Datenblock bleibt unverändert:

    node werkzeug/seite.mjs <kompendium/index.html>

Teile zwischen `app`- und `app-ende`-Marken gelten nur für die App.
