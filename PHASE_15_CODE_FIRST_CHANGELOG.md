# Phase 15 — Code-first labs and original R source files

## Goals
- Preserve the existing React + Vite project and the established A35 PROBA LAB visual identity.
- Reorder both Probability Lab and Monte-Carlo Lab so the original R source is visible before explanations and browser simulations.
- Provide the exact supplied source files as downloadable assets.

## Changes
- Added `app(3).R` to `public/` and `src/assets/` from the supplied original file.
- Added `monte_carlo_extensions(2).R` to `public/` and `src/assets/` from the supplied original file.
- Probability Lab now presents the original Shiny source first, followed by a structured explanation of the UI, server, `d*`, `p*`, and `r*` functions, then the interactive simulation.
- Installation module now provides a direct download for `app(3).R`.
- Monte-Carlo Lab now presents the original source first, followed by the four-stage workflow and explanations of the five estimators, then the existing simulations.
- Added large, scrollable, line-numbered R code panels with basic syntax highlighting and projector-mode typography.
- Added a final download link for `monte_carlo_extensions(2).R` after the Monte-Carlo experiment.

## Source integrity
The supplied R files are copied byte-for-byte into the project download assets. The interactive browser simulations remain separate demonstrations and do not overwrite the original R scripts.

## Validation
`npm install --no-audit --no-fund` did not complete within the available execution window, and `npm run build` could not run because Vite dependencies were not installed. A production build is therefore **not verified** in this environment.
