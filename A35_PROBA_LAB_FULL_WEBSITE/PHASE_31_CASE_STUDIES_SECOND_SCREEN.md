# Phase 31 — Cas pratiques séparés et écran secondaire synchronisé

## Cas pratiques
- Added a dedicated “Cas pratiques” navigation page.
- Moved the two probability case studies out of Probability Lab.
- Preserved their explanatory steps, visible R code, and script download links.
- Added Cas pratiques to the guided presentation sequence.

## Second screen presenter
- Added “Écran secondaire” action in the main application toolbar.
- Opens a second browser window on the same site using `?presenter=1`.
- The second window hides sidebar, topbar and presentation navigation controls.
- The original browser window remains the controller: choosing another page in the original window synchronizes the projector window.
- Font scale changes in the original window are synchronized to the projector.
- The second window shows a small live synchronization indicator.
- Communication uses BroadcastChannel between same-origin windows.

## Usage
1. Open the site in the original window.
2. Click “Écran secondaire” and allow pop-ups.
3. Move the second window to the projector/TV display.
4. Use navigation in the original window to control what is shown on the projector.
5. Keep the original window on the laptop display as the controller.

## Validation
- ZIP integrity checked.
- Build not verified because npm dependency installation timed out in the execution environment. Run `npm install && npm run build` locally.
