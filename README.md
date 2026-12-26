# Leitlinienkompendium

App zum Nachschlagen eigener Leitlinien-Kurzfassungen: Fließschemata, Kurzfassung, alle Empfehlungen, Suche mit Synonymen. Kapitel lassen sich als gelesen markieren (bleibt auf dem Gerät). Offline nutzbar, installierbar auf dem Homebildschirm.

Das Repo enthält **keine Leitlinieninhalte**. Sie kommen als `leitlinien-inhalte.txt` über „.txt einfügen“ in die App und bleiben im Speicher des Geräts.

## Inhalte erzeugen

    node werkzeug/export.mjs <kompendium/index.html> <Zielordner außerhalb des Repos>

Erzeugt `leitlinien-inhalte.txt` und `leitlinien.json` (`stand`, `bytes`). Der Stand ist die Änderungszeit der Quelldatei.

## App ändern

Bei jeder Änderung in `sw.js` die Versionsnummer in `CACHE` erhöhen.
