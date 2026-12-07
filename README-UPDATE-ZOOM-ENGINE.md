# Update: Zoom, Sudoku-Engine und Fehleranzeige

Dieses Update enthält:
- Pinch-Zoom mit Fokus auf den Punkt zwischen den Fingern sowie Verschieben bei vergrößerter Ansicht
- Zurücksetzen der Ansicht auf 100 %
- zusätzliche Validierung der generierten Sudoku-Lösung und eindeutigen Rätsel-Lösung
- erweiterte Engine-Tests über mehrere Tages-Seeds
- optionale Einstellung „Fehler direkt anzeigen“ (standardmäßig ausgeschaltet)
- Beibehaltung vorhandener Spielstände und Einstellungen

## Einspielen
1. ZIP entpacken.
2. Die enthaltenen Dateien unter `src/` und `tests/` in deinem Repository an denselben Stellen überschreiben.
3. In Codespaces ausführen:

```bash
npm ci
npm run lint
npm run build
```

4. Wenn beides erfolgreich ist, committen und pushen:

```bash
git add src tests README-UPDATE-ZOOM-ENGINE.md
git commit -m "Improve Sudoku zoom and validate puzzle engine"
git push
```

Die Fehleranzeige ist zunächst ausgeschaltet und kann in den Einstellungen aktiviert werden. Bestehende gespeicherte Schriftgrößen und Tages-Spielstände bleiben erhalten.
