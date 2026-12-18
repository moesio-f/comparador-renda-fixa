## 1. Tax regime engine

- [x] 1.1 Add the fixed 5% IR regime to `TaxRegime` and define shared date constants and helpers for the 2026-12-31 cutoff and the 2026-12-16 to 2026-12-31 banner window
- [x] 1.2 Update `taxRegime` to accept an investment start date: LCI, LCA, LIG, CRI and CRA are exempt when `startDate <= '2026-12-31'` and use the fixed 5% regime on or after `2027-01-01`; keep DEB incentivada and RV exempt and all other types on the regressive table
- [x] 1.3 Update `taxes` and `computeAsset` to apply 5% IR on a positive gain with zero IOF for the fixed regime and report `0.05` as `irRate`
- [x] 1.4 Add engine tests for the cutoff date, 5% at short and long terms, zero gain, exempt DEB incentivada after 2027, and unchanged regressive/IOF circuitry
- [x] 1.5 Pass the investment start date from all callers: comparator/primary rows, simulator primary phase (`today`), simulator reinvestment phase (`maturity`), and help example calculations

## 2. Equivalence with 5%

- [x] 2.1 Extend `EquivalenceInputs` with a counterpart regime (`exempt` or fixed 5%), defaulting by current date in `defaultState` and in state normalization/URL decoding when the field is missing
- [x] 2.2 Generalize `equivalentRate` to take the counterpart regime and use kept factors (1 exempt, 0.95 fixed 5%, `(1 - IOF) × (1 - IR)` regressive) for both exact and shortcut results
- [x] 2.3 Add equivalence tests: exempt results stay at 86,53% / 100% over 730 days, 5% results are 90,60% exact and 89,47% shortcut, round trip returns 100%, and IOF only applies on the regressive side
- [x] 2.4 Add state tests confirming the counterpart choice is saved, restored and encoded in share links, with old state/link payloads defaulting by date
- [x] 2.5 Update the equivalence page: counterpart selector with clear regime labels, direction labels naming the chosen regime, date-based default, transition note after 2027, and result facts/table showing both IR rates

## 3. Comparator and simulator UI

- [x] 3.1 Update the asset tax badge to show "Isento", "IR 5%" or "Tributado" from the dated tax regime and react to type/flag changes
- [x] 3.2 Verify comparator and simulator results/charts recompute with 5% IR after 2027 and show the IR rate in the results table and summary totals
- [x] 3.3 Update help simulator example calculation and chart behavior notes so the 5% line has no regressive steps

## 4. Transition banner

- [x] 4.1 Add an app-wide banner in `App.svelte` shown only from 2026-12-16 through 2026-12-31, in Brazilian Portuguese without em dashes, citing Lei nº 15.588/2026, the five affected types, the 2027-01-01 effective date, the 2026-12-31 grandfathering rule, and the continued exemption for debêntures incentivadas
- [x] 4.2 Include an accessible link from the banner to the IR section of "Como calculamos" and expose the banner as a named region readable by screen readers
- [x] 4.3 Add date-window tests for banner visibility before publication, during the transition, on 2026-12-31 and from 2027-01-01

## 5. Help and verification

- [x] 5.1 Update "Como calculamos": IR section with both regimes and transition, equivalence section with the 5% conversion formula and kept factors, simulator section with per-phase start dates, and language/formatting without em dashes
- [x] 5.2 Run the full test suite, type check and production build and fix any failures
- [x] 5.3 Validate the OpenSpec change with `openspec validate "tributacao-renda-fixa-2027" --strict`
