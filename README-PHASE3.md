# Phase 3 – Randnotizen und Tipps

## Installation
1. ZIP in das Hauptverzeichnis des Codespace hochladen.
2. Im Bash-Terminal ausführen:
   ```bash
   unzip -o ein-sudoku-fuer-mama-phase3.zip -d .
   ```
3. Anschließend:
   ```bash
   git add .
   git commit -m "Add row and column notes and graduated hints"
   git push
   ```

## Enthaltene Dateien
- `src/App.jsx` – Randnotizen und drei Hilfestufen
- `src/Phase3.css` – Gestaltung für Randnotizen und Hinweise
- `src/engine/sudoku.js` – vollständige Sudoku-Engine inklusive Hint-Auswahl

Die vorhandene `src/App.css` und `src/index.css` bleiben unverändert.

## Hinweise
- Zeilen- und Spaltennotizen werden lokal zusammen mit dem Tages-Spielstand gespeichert.
- Tipp 1 nennt ein Feld, auf das man achten sollte.
- Tipp 2 verrät die korrekte Zahl.
- Tipp 3 trägt die Zahl automatisch ein.
- Es sind maximal drei Tipps pro Tagesrätsel möglich.
