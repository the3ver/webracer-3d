# webracer-3d

Browser-Rennspiel (Three.js, Vite). Quellcode in `src/`, Einstieg `src/index.html`, Spielinstanz im Browser als `window.game`.

## Tests
- `npm test` = Unit (`tests/unit`), Tooling (`tests/tooling`), E2E (Playwright, `tests/*.spec.js`).
- Im Container (WebGL in Software) E2E mit `npx playwright test --workers=2`; mit Standard-Workern laufen Tests in 30-s-Timeouts.

## Nutzer-Weg
Eine Funktion so prüfen, wie ein Spieler sie bedient. Headless, kein Xvfb nötig.
1. Einmalig pro Checkout: `npm ci && npx playwright install chromium`. Meldet Chromium fehlende Bibliotheken (`libnspr4.so` o. ä.): `sudo npx playwright install-deps chromium`.
2. Screenshot: `npm run proof -- <url-pfad> [--click <selector>]... [--wait <ms>] [--name <datei>]`. Das Skript (`scripts/proof.js`) startet Vite selbst, öffnet die Seite in Chromium (1280x720), klickt die Selektoren der Reihe nach, wartet (Standard 1500 ms) und schreibt `proof/<name>.png` (ignoriert von Git). JS-Fehler der Seite erscheinen als `pageerror:` in der Ausgabe.
3. Rennen starten: `npm run proof -- / --click '#btn-start' --wait 6000 --name rennen` (Countdown dauert ca. 4 s). Strecke wählen per `--click '#btn-track-canyon'` vor `#btn-start`; Selektoren stehen in `src/index.html`.
4. Braucht der Beweis Tastatur oder Spielzustand (Gas, Position setzen über `window.game`), eine Playwright-Spec nach dem Muster `tests/capture-tracks.spec.js` schreiben, Screenshot per `page.screenshot({ path: 'proof/<name>.png' })`.
5. Screenshot ansehen (Read-Tool auf die PNG), beschreiben, was zu sehen ist, und Pfad plus Befehlsausgabe in den PR-Abschnitt "Evidence" übernehmen.
