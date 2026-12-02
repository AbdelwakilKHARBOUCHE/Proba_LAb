# Phase 21 — Readability & Real-World Monte-Carlo Application

## Changes
- Increased the size of common body text, labels, navigation, captions, and slide typography by a modest amount while preserving the existing visual identity and layout.
- Added a Formula 1 real-world application section inside Monte-Carlo Lab, using Abu Dhabi Grand Prix 2021 as the historical case-study context.
- Added an interactive Monte-Carlo teaching experiment that compares a hypothetical pit-stop decision with staying on track over 1,000–50,000 random scenarios.
- Exposed assumptions for Safety Car probability, pit-stop time loss, and fresh-tyre lap-time gain.
- Clearly labels the simulator as a pedagogical hypothetical model, not official 2021 telemetry or a reconstruction of a team's actual decision algorithm.
- Added links to the relevant research search and official Formula 1 race results.

## Scientific framing
Research into F1 race-strategy identification has explored Monte-Carlo sampling and planning for pit-stop decisions. Abu Dhabi 2021 is used here as a motivating historical case; the interactive model is illustrative and does not claim that a specific team used this exact algorithm during that race.

## Validation
- Source-level integration completed.
- A production build and live browser test still need to be run locally with `npm run build` and `npm run dev`.
