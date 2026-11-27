# Phase 26 — Presentation-first readability

- Removed the unsupported `Github` named import from `lucide-react` that caused the reported Vite build failure.
- Renamed the global presentation control to `Plein écran` and clarified its accessible label/title.
- Kept the existing presentation mode behavior: sidebar/topbar hidden, guided slide navigation, Escape to exit, fullscreen request.
- Added presentation-mode typography scaling across paragraphs, headings, controls, code, RStudio-style teaching consoles, cards and charts.
- Added responsive sizing for smaller displays and projector/TV viewing.
- Added `F` as a presentation-mode keyboard toggle while presentation mode is active and focus is not in an input.
- No claim of successful local `npm run build`: dependencies/build must be verified on the user's machine.
