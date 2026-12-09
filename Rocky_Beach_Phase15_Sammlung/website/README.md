# Rocky Beach – Phase 1 (Struktur)
index.html · css/style.css · js/app.js · data/catalog.js (Titel UNVERIFIZIERT)
private/ ist NICHT zum Hochladen gedacht (steht in .gitignore). Bestand nach dem Start per "Import" laden.

## Fall des Tages
Daten erzeugen: `python3 tools/build_puzzle_data.py Serie.json` (Serie.json von dreimetadaten.de/data/Serie.json).
Optional Kategorien in `data/puzzle_tags.json` ({"111":{"type":[...],"place":[...],"crime":[...],"object":"..."}}).
Tests: `npm i jsdom` und `node tests/daily.test.js` (erfundene Testdaten nur im Temp-Ordner).

Datenstand: dreimetadaten.de Serie.json vom 18.11.2026 (CC BY 4.0). Mehrteiler laut Quelle: 100, 125, 150, 175 (je A–C), siehe data/catalog.js (CATALOG_PARTS).

## Phase 12 – Inhaltskategorien (09.12.2026)
- Elf Vergleichsfelder: bisherige sechs + Laufzeit, Themen, Nebenfiguren, Mystery, Coverillustration.
- 246 bestehende Metadatensätze, 241 Laufzeiten; redaktionelle Inhalts-Tags für Folgen 1–12, Coverillustration für 1–3. Quellen pro Datensatz in `data/puzzle_tags.json`, auch nach Auflösung sichtbar.
- Inhalts-Tags sind nicht erschöpfend; Vergleiche beziehen sich auf erfasste Merkmale, keine Aussage über Abwesenheit eines Motivs oder einer Figur. Fehlende Daten werden neutral angezeigt. Keine automatische Ableitung aus Titeln.
- Wiki-Direktzugriff blockiert; ausgewählte indexierte Wiki-Seiten und offizielle Inhaltsangaben verwendet. Bestehende Produktionsdaten aus Phase 11 beibehalten, nicht vollständig neu abgeglichen. Der Abruf des vollständigen JSON im Arbeitscontainer war nicht möglich.
- Spielplan und Speicherkeys unverändert. Bestehende Rätsel werden nicht umgeplant; Inhalte können nachträglich ergänzt werden. Neue Kategorien können daher bei vielen Fällen noch unbekannt sein.
- Update auf GitHub: entpackten Inhalt in vorhandenes Repository (gleiche Pfade) hochladen, Commit. Nicht die ZIP selbst. Vorher Backup der Sammlung empfohlen. Spielstände bleiben bei gleicher Website-Adresse im selben Browser erhalten.

## Phase 14 – Design
Responsive Typografie, vollständige Titel im Informationsbereich (kein doppelter Titel im Farbfeld), bündige Statusbuttons, responsive Statistik- und Rätselraster. Keine Änderungen an Spielplan, Daten oder Speicherlogik.


## Phase 15 – integrierter Ausgangsbestand
107 vorhandene und 2 zu prüfende Folgen als Standard für neue Browser. Bestehende gültige lokale Sammlungen haben Vorrang. Der Standardbestand ist im öffentlich ausgelieferten JavaScript sichtbar; keine geräteübergreifende Synchronisierung.
