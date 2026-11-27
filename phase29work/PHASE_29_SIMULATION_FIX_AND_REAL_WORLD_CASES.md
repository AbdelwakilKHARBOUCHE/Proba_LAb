# Phase 29 — Simulation fix & real-world examples

## Correctifs
- `/api/simulate` converts each data-frame row to scalar JSON values with `jsonlite::unbox`, matching Recharts data expectations.
- React normalizes one-element arrays defensively and validates both chart series before marking a simulation successful. Invalid chart payloads now produce a visible error instead of an empty chart.
- R console safe-function lookup now searches `stats`, `utils`, then `base`, including `head()` and `tail()`.
- Corrected the generated exponential R command to use the selected `rate` parameter.

## Cas pratiques ajoutés à Probability Lab
1. Contrôle qualité de sachets de sucre : loi normale X ~ N(500, 8²), non-conformité sous 490 g.
2. Fiabilité des batteries : loi exponentielle de moyenne 1 000 h, taux λ = 0,001 par heure.

Each case loads its distribution and parameters into the existing Probability Lab controls. The full supplied R scripts are available as downloads in `public/`.

## Test
Run `npm install`, `npm run build`, start the R API with `Rscript --vanilla backend/start-api.R`, then test the two presets. Build validation was not completed in this environment because dependency installation did not finish.
