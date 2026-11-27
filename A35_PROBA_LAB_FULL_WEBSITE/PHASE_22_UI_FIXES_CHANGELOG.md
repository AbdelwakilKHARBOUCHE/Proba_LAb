# Phase 22 — UI readability and layout fixes

Based on the Phase 21 project and the three screenshots provided.

## Fixed
- Removed the Phase 21 global `!important` font-size overrides that were collapsing responsive heading sizes and causing the QR page title and presentation cover title to overlap.
- Replaced them with a restrained 1px increase for body/control text while preserving component-specific responsive heading scales.
- Added explicit block/spacing/line-height rules for the presentation cover eyebrow, title and subtitle.
- Removed a literal `\\n` text artifact between the Probability Lab console and reference panel render branches.
- Preserved the Phase 21 Formula 1 Monte-Carlo case study and all existing modules/assets.

## Validation
- JSX transpilation checked with TypeScript `transpileModule`.
- Full `npm run build` was not completed in this environment because `npm install` did not finish before the execution timeout. Run `npm install` then `npm run build` locally to confirm the production bundle.
