# GitHub Pages & PWA – Veröffentlichung

Dieses Paket macht das bestehende Vite-/React-Projekt unter `tbitzan-coder/sudoku-fuer-mama` für GitHub Pages bereit. Die App bleibt vollständig weiterentwickelbar: lokal läuft Vite weiterhin unter `/`, GitHub Actions baut automatisch mit `/sudoku-fuer-mama/`.

## 1. Dateien übernehmen

ZIP im Hauptverzeichnis des Codespaces hochladen und dort entpacken:

```bash
unzip -o sudoku-fuer-mama-github-pages.zip -d .
```

Das Paket ersetzt:
- `vite.config.js`
- `index.html`
- `public/sw.js`

und ergänzt:
- `.github/workflows/deploy-pages.yml`
- `README-GITHUB-PAGES.md`

## 2. Lokal prüfen

```bash
npm ci
npm run lint
npm run build
```

Optional kann der Produktionsbuild lokal angesehen werden:

```bash
npm run preview -- --host 0.0.0.0
```

## 3. Änderungen zu GitHub pushen

```bash
git add .
git commit -m "Prepare Sudoku PWA for GitHub Pages"
git push
```

## 4. GitHub Pages einmalig aktivieren

Im GitHub-Repository:
1. **Settings** öffnen.
2. Links **Pages** auswählen.
3. Unter **Build and deployment** bei **Source** die Option **GitHub Actions** auswählen.

Danach startet der Workflow automatisch nach jedem Push auf `main`.

## 5. App-Adresse

Für dieses Repository lautet die erwartete Adresse:

https://tbitzan-coder.github.io/sudoku-fuer-mama/

Der erste Deployment-Lauf kann ein bis wenige Minuten dauern. Den Status findest du im Reiter **Actions**. Öffne den erfolgreichen Workflow und dort die Deployment-URL.

## 6. Auf Android installieren

1. Die veröffentlichte HTTPS-Adresse in Chrome öffnen.
2. Warten, bis die Seite vollständig geladen ist.
3. Chrome-Menü (⋮) öffnen.
4. **App installieren** oder **Zum Startbildschirm hinzufügen** wählen.

Die App nutzt ein Web-App-Manifest, passende Icons und einen Service Worker. Der Service Worker lädt beim Installieren die gebauten App-Dateien in den Cache, sodass die App nach dem ersten erfolgreichen Online-Aufruf auch offline starten kann.

## 7. Später weiterentwickeln

Ganz normal im Codespace arbeiten:
```bash
npm run dev -- --host 0.0.0.0
```

Nach Änderungen:
```bash
npm run lint
npm run build
git add .
git commit -m "Describe your change"
git push
```

Jeder Push auf `main` startet automatisch einen neuen GitHub-Pages-Build und ein Deployment.

## Hinweise
- Die App ist eine statische PWA; es gibt keinen Server und keine Benutzerkonten.
- Sudoku-Spielstände, Notizen und Kalenderhistorie liegen lokal im Browser auf dem jeweiligen Gerät.
- Lokale Entwicklungsdaten werden nicht automatisch mit dem Handy synchronisiert.
- Der Offline-Cache wird beim ersten erfolgreichen PWA-Aufruf aufgebaut. Zum ersten Laden ist daher eine Internetverbindung erforderlich.
- Wenn die Repository-Adresse oder der Repository-Name geändert wird, muss der GitHub-Pages-Basispfad in `vite.config.js` angepasst werden.
