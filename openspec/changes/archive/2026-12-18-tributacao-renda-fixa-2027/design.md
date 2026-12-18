## Context

See `proposal.md` for motivation. The app already keeps all tax constants and regime selection in `src/lib/engine/tax-rules.ts`, applies them in `computeAsset`, and uses the same engine from the comparator, the equivalence calculator and both phases of the simulator. The app assumes every investment starts today (`today()`), has no purchase or issuance date field, and evaluates the current date at load. There is no server, so a date-based transition has to happen entirely in the browser with no data migration.

## Goals / Non-Goals

**Goals:**
- Make the engine pure and testable by passing an explicit investment start date instead of reading the clock inside tax rules.
- Switch the five newly taxed types from exempt to 5% IR automatically on 2027-01-01, including across the simulator's primary and reinvestment phases.
- Keep debêntures incentivadas exempt and keep all other types and IOF/custody behavior unchanged.
- Show the transition banner only in the publication-to-vigência window, driven by the current local date.
- Let the equivalence calculator compare the regressive table against either the exempt side or the fixed 5% side, defaulting to 5% from 2027.

**Non-Goals:**
- Modeling an existing title bought before 2027 as exempt after the cutoff. The app continues to simulate from the current date; there is no per-asset issuance/settlement date or checkbox.
- Changing IOF or creating a new IOF regime for the five types; the law excerpt only changes IR.

## Decisions

### Decision 1: Explicit third regime instead of overloading `taxed`

`TaxRegime` gains a distinct value for the fixed 5% regime (alongside exempt and the regressive IR table). `taxRegime(type, incentivized, startDate)` returns the regime from type, flag and date, and `taxes` takes that value to pick between zero, 5% of gain, or the regressive table. The fixed 5% branch applies IR only to a positive gain, with no IOF, and reports `0.05` as the IR rate so existing result columns and labels show it without special casing.

**Alternatives considered:**
- Adding a 5% bracket to `IR_BRACKETS`: wrong, because the fixed rate does not depend on holding period and the regressive table is also used for CDB and Tesouro.
- Computing a flag only in UI and passing `exempt` to the engine: would leak tax rules into components and break equivalence/simulator reuse.

### Decision 2: Regime keyed by investment start date, passed by callers

The engine computes the cutoff comparison against an explicit ISO date (`startDate <= '2026-12-31'` means old rules). The comparator and simulator primary phase pass `today()`; the simulator reinvestment phase passes the asset's `maturity`. This makes the new-issuance rule work for a reinvestment started in 2027 even when the primary investment started in 2026, and avoids hiding `new Date()` inside pure engine functions.

**Alternatives considered:**
- Using only the app's current date for every phase: simpler, but a 2026 LCA reinvested at maturity in 2028 would incorrectly stay exempt.
- Adding a global "rules version" in state: stale for long-lived tabs and saved links; the date should win.

### Decision 3: Banner window is publication to the day before vigência

A small banner component (or block in `App.svelte`) is rendered when the local date is between `2026-12-16` and `2026-12-31` inclusive. It is not dismissible and is not persisted, so no state or URL changes are needed. After 2027-01-01 the banner disappears; the badge, help section and results table carry the current rule. The date boundary is shared with the tax-rule cutoff through one constant or helper, and tests use injected dates rather than the real clock.

**Alternatives considered:**
- Always show a "new rule" banner after 2027: becomes permanent clutter and ages badly.
- Persist dismissal in browser storage: adds state migration and a control that only matters for two weeks.

### Decision 4: Generalize the equivalence kept factor and add a counterpart regime

`equivalence.ts` takes the counterpart regime (`exempt` or the fixed 5% regime) alongside the existing direction. Each side has a kept factor: 1 for exempt, 0.95 for the fixed 5% regime (no IOF), and `(1 − IOF) × (1 − IR)` for the regressive table (IOF only on the regressive side for terms under 30 days). The exact target gross factor is `1 + (grossFactor − 1) × keptSource ÷ keptTarget`, and the shortcut multiplies the entered rate by `keptSource ÷ keptTarget`. With the exempt counterpart both formulas reduce to the existing results (86,53% and 100% over 730 days); with the 5% counterpart, 100% do CDI from a CDB becomes 90,60% do CDI exact and 89,47% do CDI by shortcut.

`EquivalenceInputs` gains the counterpart field. `defaultState()` uses the date-based default, and the saved-state normalizer and URL decoder fill the field when absent: exempt before 2027-01-01, fixed 5% on or after. A stored explicit choice is never overwritten. The page exposes a selector with labels naming each regime, defaults it by date, shows both applicable IR rates in the result and table, and explains that the exempt side means a debênture incentivada or a title issued and settled by 2026-12-31.

**Alternatives considered:**
- Replace the exempt side with 5% everywhere: breaks the still-valid debênture incentivada comparison.
- Keep only the exempt conversion and update copy: leaves the main LCI/LCA-vs-CDB question unanswerable from 2027.
- Two separate pages or tabs: duplicates inputs, table and URL state; one selector is enough.

### Decision 5: Grandfathering is disclosed, not modeled per asset

The app's model starts every investment today, so a title entered before 31/12/2026 is treated as issued at that start date; after 1/1/2027 the same saved entry is recomputed as a new investment under the 5% default. The banner and help state the legal grandfathering, but the engine cannot know whether a user holds an existing title without a new field. Adding a per-asset "emitido até 31/12/2026" flag is an open follow-up.

**Alternatives considered:**
- Add the flag now: more faithful for existing holdings, but introduces UI, state sync, URL encoding and default-migration work beyond the stated goal of date-gated defaults.
- Infer from `localStorage` save time: unreliable (state can be edited/shared later) and not visible to the user.

## Risks / Trade-offs

- **[Risk] Saved 2026 comparisons flip to 5% on 2027-01-01** → Accepted because the app simulates from today; documented in help. If users need existing-title comparisons, add the per-asset legacy flag later.
- **[Risk] Old saved equivalence state or links pick the 5% default after 2027** → Mitigated by the visible selector; the date default applies only when the field is missing, and an explicit choice persists.
- **[Risk] User clock/timezone differs from Brazilian date** → Use the browser's local calendar date consistently for both the banner and tax cutoff, matching the app's existing `today()` behavior.
- **[Risk] IOF assumption** → The law excerpt mentions only IR; the spec keeps zero IOF for the five types. If the final law or regulation applies IOF, update the tax-rules constants and spec.
- **[Risk] "Retido na fonte em caráter definitivo" affects cash timing** → The engine applies tax once at maturity/redemption, already the app's model; the help text states definitive withholding rather than modeling monthly withholding.

## Migration Plan

`EquivalenceInputs` gains the counterpart regime field, so saved state and share URLs carry one more value. Existing state or links without it normalize to the date-based default (exempt before 2027-01-01, fixed 5% on or after). No other stored fields change. Deploy the code before 2026-12-16; the banner and rule switch activate automatically from the local date. Rollback is a code revert; saved entries with the new field are ignored by the old decoder if needed, but no destructive migration runs.

## Open Questions

- Should a future change add a per-asset "emitido e integralizado até 31/12/2026" flag so users can keep modeling legacy exempt titles after 2027?
