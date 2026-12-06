# Phase 4 – Kalender, Zoom, Einstellungen und Offline-PWA

## Dateien einspielen
1. ZIP in das Hauptverzeichnis deines Codespaces hochladen.
2. Im Bash-Terminal ausführen:
   ```bash
   unzip -o ein-sudoku-fuer-mama-phase4.zip -d .
   ```
3. Anschließend:
   ```bash
   git add .
   git commit -m "Add calendar history, pinch zoom and offline PWA"
   git push
   ```

## Enthaltene Funktionen
- Kalender mit Monatsnavigation und Status: gelöst / begonnen / nicht gespielt
- Vergangene Tagesrätsel sind nur als Verlauf sichtbar und nicht erneut spielbar
- Mehrere vollständige Tipp-Zyklen: Hinweis auf Feld → Zahl verraten → Zahl eintragen → neuer Zyklus möglich
- Anzahl gestarteter Tipp-Zyklen und aktuelle Tippstufe werden gespeichert
- Randnotizen werden weiter lokal gespeichert
- Schriftgrößeneinstellung wird dauerhaft gespeichert
- Pinch-to-Zoom direkt auf dem Sudoku (1,0× bis 1,8×), ohne Zoom-Buttons
- PWA-Manifest, SVG-/PNG-App-Icons (192/512 px) und Service Worker für Offline-Caching

## Wichtig zum Testen
- Der Service Worker wird nur im Production-Build registriert, nicht in der normalen Vite-Entwicklungsvorschau.
- Zum Testen des Offlinebetriebs muss die veröffentlichte HTTPS-Seite einmal online geladen werden. Danach kann sie im Flugmodus erneut geöffnet werden.
- Die Sudoku-Daten und der Kalender bleiben lokal im Browser auf diesem Gerät. Sie werden nicht zwischen Geräten synchronisiert.
- Der Kalender kann nur Tage anzeigen, an denen die App auf diesem Gerät bereits benutzt wurde.
