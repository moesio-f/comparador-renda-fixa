## Context

The app is a Svelte 5 SPA with four tabs (comparator, equivalence, breakeven, help). The engine in `src/lib/engine/` computes fixed-income returns: `computeAsset(input, term, indicators)` returns `AssetResult` with gross, net, IR, IOF, custody, and annualized rates. Tax logic lives in `tax-rules.ts`. The comparator page manages an `Asset[]` list, renders per-asset cards and a multi-line growth chart. State is stored in `localStorage` and encoded in share URLs via lz-string.

Charts use Chart.js v4 with `LineController`; stacked area support is built into Chart.js and requires only `stacked: true` on the y-axis scale. The codebase already defines 8 series colors as CSS custom properties (`--series-1` through `--series-8`).

## Goals / Non-Goals

**Goals:**
- New Simulator page with independent asset list, shared horizon, and per-asset reinvestment
- Reuse `computeAsset`, `AssetCard`, and the engine with zero changes to accrual or tax math
- Stacked area chart showing portfolio composition over time
- Portfolio-level aggregated metrics (total invested, net, IR paid, etc.)
- Renda Variável as an exempt type with existing indexers
- Persistent state and share links matching the comparator's pattern

**Non-Goals:**
- Asset allocation / rebalancing during the simulation
- Monte Carlo or probabilistic projections
- Importing real portfolio data
- Changing the comparator or equivalence/breakeven pages
- New npm dependencies

## Decisions

### Decision 1: SimAsset as a type alias, not a new interface

`SimAsset = Asset & { reinvestIndexer: Indexer; reinvestRate: number | null }`. The `Asset` shape (id, name, type, indexer, rate, amount, maturity, incentivized) is shared. The simulator adds two reinvestment fields. This avoids duplicating `AssetCard` logic and keeps validation straightforward.

**Alternatives considered:**
- Separate `SimAsset` interface without extending `Asset`: more type-safe but duplicates field definitions and makes `AssetCard` reuse awkward.
- Add optional reinvestment fields directly to `Asset`: couples the comparator to simulator concerns; the comparator would carry dead fields.

### Decision 2: Separate state slice in AppState

```typescript
interface AppState {
  assets: Asset[];              // comparator (unchanged)
  simulator: {
    horizon: number;            // years
    assets: (Asset & { reinvestIndexer: Indexer; reinvestRate: number | null })[];
  };
  equivalence: EquivalenceInputs;
  breakeven: BreakevenInputs;
  overrides: Overrides;
}
```

The simulator has its own asset list. Switching tabs does not cross-contaminate state. Each page's save/restore logic handles only its slice, but the whole `AppState` is persisted and shared as one unit.

**Alternatives considered:**
- Share `assets[]` between comparator and simulator with a mode toggle: confusing — assets have different semantics (per-asset maturity vs shared horizon). The user would lose comparator data switching to simulator and back.
- Separate `localStorage` key: doubles persistence logic for no benefit.

### Decision 3: Two-phase computation per asset

For each simulator asset and each target month M:

```
if M <= asset.maturity:
  result = computeAsset(primaryInput, term(today → M), indicators)
else:
  baseValue = computeAsset(primaryInput, term(today → maturity), indicators).net
  result = computeAsset(reinvestInput(baseValue), term(maturity → M), indicators)
```

`computeAsset` is called with the asset's own type and `incentivized` flag in both phases. For exempt types (LCI, LCA, RV), tax is zero in both phases — correct. For taxed types (CDB), the reinvestment phase applies IR on the new gain using the reinvestment period's holding days, which models paying IR at maturity and IR again on reinvestment gains.

This is implemented in a new `src/lib/engine/simulator.ts` module with two exports:
- `simAssetValueAt(asset, targetDate, app): number | null` — single asset at a single date
- `portfolioSeries(assets, horizon, app): { total: SeriesPoint[], perAsset: Series[][] }` — all assets at all monthly steps

**Alternatives considered:**
- Compute directly via `grossFactor` without `computeAsset`: would need to duplicate tax, custody, and validation logic. `computeAsset` already handles all of this.
- Compute reinvestment as simple compound interest without taxes: unrealistic for taxed reinvestments. Users comparing CDB reinvestment at 100% CDI vs IPCA+ 3% need the tax difference visible.

### Decision 4: Stacked area chart via Chart.js

Chart.js's area chart is a line chart with `fill: true` and `stacked: true` on the y-axis scale. Each dataset represents one asset's contribution. The y-value at each point is the asset's net value at that date. With stacking enabled, the top of the stack IS the total portfolio value — no separate total dataset needed. Hover tooltips show per-asset breakdown naturally.

The existing `GrowthChart.svelte` uses `LineController` with `fill: false`. A new `PortfolioChart.svelte` component is cleaner than overloading `GrowthChart` with modes, because the data shape differs (stacked vs independent lines) and the chart config differs significantly (stacked y-axis, area fill, different tooltip format).

**Alternatives considered:**
- Extend `GrowthChart` with a `mode` prop: the config divergence (stacked y-axis, fill, tooltip format, legend position) would require ~40 lines of conditional logic. A separate component is ~120 lines total and the existing one stays readable.
- Use a different chart library: Chart.js is already installed and supports stacked areas. No dependency change needed.

### Decision 5: AssetCard with reinvestment via optional prop

`AssetCard.svelte` gains an optional `simulator` boolean prop. When true, the card renders two additional dropdowns below the maturity field: "Reinvestimento — Indexador" and "Reinvestimento — Taxa". The reinvestment fields are bounded by a light separator line and labeled "Reinvestimento após vencimento".

Default tracking: when the user changes the primary indexer and the reinvestment indexer hasn't been explicitly changed (tracked via a `reinvestOverridden` flag on the row, not persisted), the reinvestment indexer follows. Same for rate. Once the user manually changes a reinvestment field, it stops tracking the primary.

**Alternatives considered:**
- Separate `SimAssetCard.svelte`: cleaner separation but duplicates ~80% of `AssetCard`'s template and styles. The optional prop approach adds ~25 lines to the existing component.
- Always show reinvestment fields: clutters the comparator UI for no benefit.

### Decision 6: Horizon as integer years

The user types an integer number of years (default: 5). Internally, the horizon date is `addDays(today, horizon * 365)`. The `termTo(date)` function handles business-day counting from today to that date, using the same holiday data as the rest of the app.

**Alternatives considered:**
- Date picker: more precise but the use case is "what will I have in 10 years?", not "what will I have on March 15, 2035?".
- Months slider: finer granularity but adds UI complexity. Years is the natural unit for long-horizon thinking.

### Decision 7: URL encoding for simulator state

The `encodeState`/`decodeState` functions in `url.ts` already serialize the full `AppState`. Since `AppState` gains a `simulator` key, the existing `s=` parameter carries simulator assets automatically when the user is on the simulator page. The "Copiar link" button already calls `app.shareUrl()`, which encodes the current `AppState`.

No URL format change needed. The link carries all page states; when opened, the router's route determines which page renders and which slice is visible. This matches the current behavior (a link from the equivalence page carries comparator assets too, they're just not shown unless the user switches tabs).

### Decision 8: Simulator CRUD in app.svelte.ts

The `App` class gains methods mirroring the comparator's:
- `addSimAsset()` — pushes a new `SimAsset` with defaults (horizon date as maturity, reinvestment matching primary)
- `duplicateSimAsset(id)` — copies with new UUID
- `removeSimAsset(id)` — filters out

These operate on `this.state.simulator.assets`. The existing `addAsset`/`removeAsset`/`duplicateAsset` stay untouched for the comparator.

## Risks / Trade-offs

- **[Risk] Tax double-count on reinvestment**: `computeAsset` applies IR to the reinvestment gain using the reinvestment holding period. For a 7-year reinvestment, the IR bracket would be 15% (above 720 days). But if the reinvestment indexer is `CDI_PCT` and the rate is 100%, the reinvestment is treated as a new CDB with its own IR logic — this is conceptually correct (you'd buy a new CDB with the maturity proceeds) but may surprise users who think of reinvestment as "the money keeps growing tax-free." → **Mitigation**: The help section explains the two-phase model. The summary card shows total IR paid across both phases.

- **[Risk] RV type visible in comparator**: Adding `'RV'` to the global `AssetType` union and `ASSET_TYPES` array means it appears in the comparator's type dropdown too. This is harmless (RV works the same math, just exempt), but the comparator is labeled "Comparador de Renda Fixa" and RV is not fixed income. → **Mitigation**: Acceptable — the label is accurate (it IS a comparator) and disabling it per-page adds complexity for marginal UX benefit. If this becomes confusing, a future change can filter `ASSET_TYPES` per page.

- **[Risk] Horizon shorter than some maturities**: If the user sets a 3-year horizon but has an asset maturing in 5 years, the asset's maturity is beyond the horizon. The computation should still work — the asset uses its primary rate up to the horizon (never reaching reinvestment). → **Mitigation**: The horizon input doc says "some assets may not mature within this horizon." The chart simply stops at the horizon.

- **[Trade-off] No inflation-adjustment for the total**: Portfolio metrics are in nominal reais. For a 10-year simulation, R$ 82.000 in 2036 is not the same as R$ 82.000 today. The app already has IPCA projections and could compute a "real" (inflation-adjusted) portfolio value. → **Deferred**: Not in scope. Users who care about real returns can compare the annualized net rate to the IPCA projection manually.
