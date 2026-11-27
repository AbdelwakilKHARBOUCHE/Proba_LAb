# Phase 27 — Global Fullscreen & Large Text

- Kept the existing global fullscreen/presentation mode available from every page via the topbar.
- Added persistent-in-session text size controls (A− / A+) to normal and fullscreen views, adjustable from 100% to 150%.
- Increased default typography across lesson content, paragraphs, labels, buttons, headings, code examples and RStudio-style teaching console.
- Increased presentation-mode typography further for projector/TV legibility.
- Kept sidebar and topbar hidden in fullscreen; added always-visible fullscreen controls for text size and exit.
- Preserved existing guided presentation navigation and other project files.
- Build must be verified locally with `npm run build`; this environment did not run the user's Windows dependencies.
