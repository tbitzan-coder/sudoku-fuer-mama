# ESLint-Fix für GitHub-Pages-PWA

Dieses Patch-Paket enthält nur die beiden Dateien, die beim Lint-Lauf beanstandet wurden:
- `vite.config.js`: `env` und `cwd` werden explizit aus `node:process` importiert.
- `public/sw.js`: unnötiger try/catch-Block im Asset-Fetch wurde entfernt.

Im Codespace im Repository-Hauptverzeichnis ausführen:
```bash
unzip -o sudoku-fuer-mama-lint-fix.zip -d .
npm run lint
npm run build
```
