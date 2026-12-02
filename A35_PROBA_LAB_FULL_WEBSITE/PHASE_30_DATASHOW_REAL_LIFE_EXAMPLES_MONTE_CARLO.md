# Phase 30 — Real-life examples, Monte-Carlo and DataShow

## Probability Lab
- Added an instructional explanation to each real-world case (normal distribution: sugar-package quality control; exponential distribution: battery lifetime).
- Added visible R code snippets directly inside each example using expandable code panels.
- Included the logic of theoretical probability vs simulated frequency and the key R functions.
- Retained links to the complete supplied R scripts.

## Monte-Carlo Lab
- Retained the Abu Dhabi 2021 F1 educational reconstruction.
- Added a second real-world-inspired case: project schedule risk using three sequential PERT-style task durations.
- Interactive parameters: simulation count and deadline.
- Outputs: mean project duration, probability of delay, and P90 duration.
- Added a full visible R script, copy action and downloadable `.R` file.

## DataShow / projector
- Renamed the global fullscreen action to “Mode DataShow”.
- Improved projector typography, high-contrast code blocks, wide content canvas, card spacing and chart height.
- Existing Escape and presentation controls remain available.

## Validation
- Source files and ZIP structure are checked.
- `npm install` could not complete in the build environment (dependency installation timed out), so a production build is not claimed as verified.
- On Windows, run `npm install`, `npm run build`, then `npm run dev` locally.
