# Rocky Beach – Phase 1 (Struktur)
index.html · css/style.css · js/app.js · data/catalog.js (Titel UNVERIFIZIERT)
private/ ist NICHT zum Hochladen gedacht (steht in .gitignore). Bestand nach dem Start per "Import" laden.

## Fall des Tages
Daten erzeugen: `python3 tools/build_puzzle_data.py Serie.json` (Serie.json von dreimetadaten.de/data/Serie.json).
Optional Kategorien in `data/puzzle_tags.json` ({"111":{"type":[...],"place":[...],"crime":[...],"object":"..."}}).
Tests: `npm i jsdom` und `node tests/daily.test.js` (erfundene Testdaten nur im Temp-Ordner).

Datenstand: dreimetadaten.de Serie.json vom 18.11.2026 (CC BY 4.0). Mehrteiler laut Quelle: 100, 125, 150, 175 (je A–C), siehe data/catalog.js (CATALOG_PARTS).
