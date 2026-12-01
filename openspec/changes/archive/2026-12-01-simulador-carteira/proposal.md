## Why

The comparator helps pick the best single asset, but investors hold portfolios — multiple assets with different maturities, rates, and reinvestment strategies. There's no way today to project what a mix of assets will be worth at a future horizon, especially when assets mature mid-horizon and proceeds must be reinvested. Users also want to include "Renda Variável" estimates alongside fixed-income products.

## What Changes

- **New page**: "Simulador" tab with its own asset list, independent from the comparator
- **Shared horizon**: User sets a single horizon in years; all assets project to that point
- **Per-asset reinvestment**: Each asset specifies a reinvestment indexer and rate, applied after the asset matures until the horizon. Defaults to the asset's own primary rate
- **Renda Variável asset type**: New `RV` type, exempt from IR/IOF (user estimates net return). Uses the same indexer system — the user picks the indexer and rate they believe represents the return
- **Portfolio aggregation**: Sum all asset net values at each monthly step up to the horizon
- **Stacked area chart**: Shows portfolio total and each asset's contribution over time
- **Portfolio summary**: Cards showing total invested, gross, net, gain, IR, IOF, custody, and annualized return
- **Persistence and sharing**: Simulator state saved to browser storage and encodable in share links, same pattern as the comparator

## Capabilities

### New Capabilities
- `simulador-carteira`: Portfolio simulation with multiple assets, shared horizon, per-asset reinvestment, aggregated results, and Renda Variável support. The page lets users add/edit/remove assets (reusing the asset input pattern from the comparator), set a horizon in years, configure reinvestment per asset, and see the projected portfolio value over time with tax and fee breakdowns.

### Modified Capabilities
- `motor-calculo`: Add `RV` (Renda Variável) to supported asset types, tax regime `exempt`. No new indexers — RV uses the existing five. The type list and exempt set in `tax-rules.ts` gain one entry.
- `estado-persistente`: AppState gains a `simulator` key (`{ horizon: number, assets: SimAsset[] }`) that participates in save, restore, and URL encoding. `SimAsset` extends `Asset` with `reinvestIndexer` and `reinvestRate`.
- `ajuda-formulas`: Help page gains a "Simulador de Carteira" section explaining reinvestment math and portfolio aggregation.

## Impact

- **Engine** (`src/lib/engine/`): `types.ts` adds `'RV'` to `AssetType`; `tax-rules.ts` adds `'RV'` to exempt set. New `simulator.ts` module with portfolio aggregation and series computation.
- **State** (`src/lib/state/`): `types.ts` adds `SimAsset` interface and `SimulatorInputs`; `app.svelte.ts` adds simulator CRUD methods; `results.ts` or new module with `portfolioSeries`; `url.ts` extends encode/decode for simulator slice.
- **UI** (`src/lib/ui/`): `AssetCard.svelte` gains optional reinvestment fields (shown in simulator mode via prop). New `PortfolioChart.svelte` (stacked area). New `PortfolioSummary.svelte` (summary cards). `IndicatorBar` is shared as-is.
- **Pages** (`src/pages/`): New `Simulator.svelte` page; `App.svelte` adds nav entry and route.
- **Labels** (`src/lib/labels.ts`): `ASSET_TYPES` gains `RV` entry. Existing ASSET_TYPES, INDEXERS reused.
- **Dependencies**: No new packages. Chart.js already handles stacked area charts.
