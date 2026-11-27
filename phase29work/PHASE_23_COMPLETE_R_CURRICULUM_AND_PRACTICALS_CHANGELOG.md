# Phase 23 — Complete R curriculum, 17-law console and advanced practicals

## R Console
- Expanded the restricted Plumber console with the complete `d*`, `p*`, `q*`, and `r*` function families for all 17 supported distributions.
- Added a distribution selector with ready-to-run examples for each of the 17 laws.
- Added an explanation of the R naming convention: density/mass, CDF, quantile, random generation.
- Expanded safe base/statistical helpers for common summaries and data manipulation.
- The browser console returns numerical/tabular output. Rich plots should be run in RStudio using the supplied scripts.

## Les bases de R
- Expanded the guided course to 20 lessons, from variables and vectors to data structures, data cleaning, dates, visualization, probability, simulation, Monte-Carlo and packages.
- Each lesson includes an objective, explanation, executable R example and copy action.
- Regenerated `public/apprendre_R_fondamentaux.R` with the lesson scripts.

## Travaux pratiques
- Expanded the TP library from 3 to 6 guided practicals:
  1. Descriptive statistics and simulation
  2. Discrete probability laws
  3. Central Limit Theorem and Moivre–Laplace approximation
  4. Monte-Carlo integration and error study
  5. Two-state Markov chain
  6. Formula 1 / Abu Dhabi 2021 educational strategy case study
- Added full downloadable scripts `TP01` to `TP06` and regenerated the combined TP script.
- The F1 exercise explicitly labels its parameters as hypothetical teaching assumptions, not FIA telemetry or a claim about an actual team's proprietary model.

## F1 visual teaching aid
- Added a looping four-stage race timeline animation for the Abu Dhabi 2021 case study, with manual step selection and reduced-motion support.

## Validation
- JSX/TSX transpilation syntax check completed with zero diagnostics for `src/main.jsx` and `src/MonteCarloIntegral.jsx`.
- Static audit confirms all 17 distributions have `d`, `p`, `q`, and `r` function names exposed in the console allowlist (68 functions total).
- Six TP scripts and the 20-lesson R script are present.
- Full `npm run build` and live R/Plumber execution were not performed in this environment; run them locally before deployment.
