# PROBA LAB — Monte-Carlo update (1.0.50)

## Changes
- Expanded the meteorological Monte-Carlo explanation: normal temperature uncertainty, Bernoulli rain occurrence, conditional rainfall amount, interpretation of the 90% interval, and explicit note that the demo is not connected to live weather data.
- Added interactive European roulette experiment with configurable players, spins and starting capital; included expected value explanation and a copyable/downloadable standalone R script.
- Added interactive Airport M/M/c queue experiment with arrival/service rates, server count, passenger count, stability validation, and a copyable/downloadable standalone R script.
- Added standalone Formula 1 Pit Stop R code with copy/download and a student challenge.
- Added student challenges and reproducibility guidance.
- Removed visible fullscreen controls from code viewers, learning header, slideshow header and TV display control; kept the ordinary reading layout and the separate-screen presentation workflow.
- Preserved the original project files, modules, TP resources, probability lab and backend. Both the repository-root app and the nested `A35_PROBA_LAB_FULL_WEBSITE` copy were updated for compatibility with the local folder path previously shared.

## R scripts added under public/
- `monte_carlo_prevision_meteo.R`
- `formula1_pit_stop_proba_lab.R`
- `casino_roulette_proba_lab.R`
- `airport_queue_mm_c_proba_lab.R`

## Build note
JSX syntax was parsed successfully for both app copies. A production Vite build could not be completed in this Linux workspace because the ZIP contains Windows-installed dependencies and the platform-specific optional Rollup native package `@rollup/rollup-linux-x64-gnu` is unavailable here. On Windows, run `npm ci` (or `npm install`) in the folder whose `package.json` you use, then `npm run build`.
