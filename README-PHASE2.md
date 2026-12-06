# Phase 2 – Sudoku Engine

## Einspielen
Entpacke dieses ZIP im Codespace. Kopiere anschließend:
- `src/engine/sudoku.js` in `src/engine/sudoku.js` (Ordner `src/engine` bei Bedarf anlegen)
- `src/App.jsx` und ersetze die bestehende Datei
- `tests/sudoku.test.js` optional als Engine-Testdatei

Die bestehende `src/App.css` und `src/index.css` bleiben erhalten.

## Bereits enthalten
- Deterministischer Generator pro lokalem Kalendertag
- Täglich zufälliger Schwierigkeitsgrad (Leicht/Mittel/Schwer)
- Zufälliges vollständiges Sudoku
- Entfernen von Zahlen nur bei eindeutiger Lösbarkeit
- Solver und Lösungsvorschau
- Konfliktprüfung für Zeile, Spalte und 3×3-Block
- Lokales Speichern des Tages-Zwischenstands in localStorage

## Tests (optional)
Vitest installieren und Testskript ergänzen:
```bash
npm install -D vitest
```
In `package.json` unter `scripts` ergänzen:
```json
"test": "vitest run"
```
Dann:
```bash
npm test
```

Hinweis: Die Schwierigkeitsstufen sind in dieser ersten Engine-Version zunächst über unterschiedliche Ziel-Anzahlen vorgegebener Felder angenähert. Eine Bewertung nach tatsächlich benötigten Sudoku-Lösungsstrategien folgt als eigener Qualitäts-Schritt.
