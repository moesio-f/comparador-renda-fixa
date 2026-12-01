## 1. Engine: types and tax rules

- [x] 1.1 Add `'RV'` to `AssetType` union in `src/lib/engine/types.ts`
- [x] 1.2 Add `'RV'` to the `EXEMPT_TYPES` set in `src/lib/engine/tax-rules.ts`

## 2. Engine: portfolio simulation logic

- [x] 2.1 Create `src/lib/engine/simulator.ts` with `simAssetValueAt(simAsset, targetDate, termFn, indicators)` — computes a single asset's net value at a target date, using the primary rate until maturity and the reinvestment rate thereafter. Calls `computeAsset` for each phase. Returns `Outcome<number>`.
- [x] 2.2 Add `portfolioSeries(simAssets, horizonDate, termFn, indicators)` to `simulator.ts` — iterates monthly from today to the horizon, calls `simAssetValueAt` for each asset at each month, and returns `{ total: SeriesPoint[], perAsset: Series[][] }` where `Series` is the existing type from `GrowthChart.svelte`.
- [x] 2.3 Add `portfolioMetrics(simAssets, horizonDate, termFn, indicators)` to `simulator.ts` — returns aggregated `{ invested, gross, net, netGain, ir, iof, custody, netAnnualRate }` by summing `computeAsset` results at the horizon for each asset individually (handles the two-phase logic internally per asset).
- [x] 2.4 Add unit test for `simAssetValueAt` in `src/lib/engine/simulator.test.ts`: asset maturing before horizon (exercises reinvestment phase), asset maturing at horizon (primary only), asset with exempt type (no tax in either phase).
- [x] 2.5 Add unit test for `portfolioMetrics`: portfolio with two assets, verify aggregation sums are correct and annualized rate is correctly derived from total invested and total net.

## 3. Labels

- [x] 3.1 Add `{ value: 'RV', label: 'Renda Variável' }` to `ASSET_TYPES` array in `src/lib/labels.ts`

## 4. State: types

- [x] 4.1 Add `SimAsset` type to `src/lib/state/types.ts`: intersection of `Asset` with `{ reinvestIndexer: Indexer; reinvestRate: number | null }`
- [x] 4.2 Add `SimulatorInputs` interface to `src/lib/state/types.ts`: `{ horizon: number; assets: SimAsset[] }`
- [x] 4.3 Add `simulator: SimulatorInputs` to `AppState` interface in `src/lib/state/types.ts`
- [x] 4.4 Update `defaultState()` in `src/lib/state/types.ts` to include `simulator: { horizon: 5, assets: [] }`

## 5. State: app methods

- [x] 5.1 Add `addSimAsset()` to `App` class in `src/lib/state/app.svelte.ts` — pushes a new `SimAsset` with defaults: type CDB, indexer CDI_PCT, rate 100, amount 10000, maturity `addDays(today, this.state.simulator.horizon * 365)`, reinvestIndexer same as indexer, reinvestRate same as rate, incentivized false
- [x] 5.2 Add `duplicateSimAsset(id)` to `App` class — deep-copies the asset with new UUID, splices after the original
- [x] 5.3 Add `removeSimAsset(id)` to `App` class — filters out by id
- [x] 5.4 Add `simulatorDaysTo(end)` and `simulatorTermTo(end)` convenience methods (or reuse existing `daysTo`/`termTo` since they operate on dates, not asset type)
- [x] 5.5 Extend `yearsInUse()` to include simulator asset maturities and the horizon date, so holidays are loaded for the simulator's date range

## 6. State: URL encoding

- [x] 6.1 Verify `encodeState` / `decodeState` in `src/lib/state/url.ts` handle the new `simulator` key in `AppState` without changes (they use `JSON.stringify` on the snapshot, so new keys are automatically included). Add a test in `src/lib/state/url.test.ts` to confirm a `SimAsset` round-trips correctly through encode/decode.

## 7. UI: AssetCard reinvestment fields

- [x] 7.1 Add optional `simulator?: boolean` prop to `AssetCard.svelte`. When true, render a "Reinvestimento após vencimento" section below the maturity field: an indexer dropdown and a rate NumberInput. Bind to `row.asset.reinvestIndexer` and `row.asset.reinvestRate`.
- [x] 7.2 Implement default-following behavior: when the user changes the primary indexer or rate and the reinvestment pair hasn't been independently changed (track with a `let reinvestOverridden = $state(false)` per card), update the reinvestment fields to match. Once the user touches a reinvestment field, set `reinvestOverridden = true` to stop tracking.
- [x] 7.3 The reinvestment section only renders when `simulator` prop is true. Use a light separator (border-top) to distinguish it from the primary fields.

## 8. UI: PortfolioChart (stacked area)

- [x] 8.1 Create `src/lib/ui/PortfolioChart.svelte` — a Chart.js stacked area chart. Accept `series: Series[]` (same type as GrowthChart) and `total: SeriesPoint[]`. Render a chart with one line dataset per asset, `fill: true`, `stacked: 'single'` on the y-axis scale. Use the same color tokens.
- [x] 8.2 Configure tooltip to show: date (title), then one label per asset with name + formatted currency, and a final bold line for the total. Use `callbacks.label` and `callbacks.afterBody` or footer.
- [x] 8.3 Ensure the chart responds to theme changes (same probe token technique as GrowthChart).

## 9. UI: PortfolioSummary

- [x] 9.1 Create `src/lib/ui/PortfolioSummary.svelte` — renders a horizontal row of metric cards or a compact table: Total Investido (sum of amounts), Valor Bruto, Valor Líquido, Rendimento Líquido, IR Total, IOF Total, Custódia Total, Retorno Líquido a.a. Each card shows label + formatted value. Zero-value lines (IOF, Custódia) are hidden.
- [x] 9.2 Accept `metrics: PortfolioMetrics` prop where `PortfolioMetrics` is the return type of `portfolioMetrics()`.

## 10. Page: Simulator

- [x] 10.1 Create `src/pages/Simulator.svelte` — mirrors the Comparator layout: left panel for assets, right panel for results. Include a horizon input at the top of the left panel (NumberInput, suffix "anos", integer, min 1, max 50).
- [x] 10.2 Derive `rows` from `app.state.simulator.assets` using a `simAssetRow()` function (similar to `assetRow()` in `results.ts`) that validates primary rate, amount, maturity, reinvestment rate, and computes the term and outcome for each asset at its own maturity.
- [x] 10.3 Derive `portfolioSeriesData` and `portfolioMetricsData` using `portfolioSeries()` and `portfolioMetrics()` from the engine, called with the simulator assets, the horizon date (`addDays(app.today, horizon * 365)`), and `app.indicators`.
- [x] 10.4 Render the asset list with `AssetCard` in simulator mode: `<AssetCard row={row} expanded={...} ontoggle={...} simulator={true} />`. Include an "Adicionar ativo" button.
- [x] 10.5 Render `PortfolioChart` with the per-asset series data.
- [x] 10.6 Render `PortfolioSummary` with the portfolio metrics.
- [x] 10.7 Handle empty state: when `simulator.assets` is empty, show an inviting message with "Adicionar ativo" button.
- [x] 10.8 Wire recompute: `$derived` reactivity ensures chart and summary update when any input changes.

## 11. App integration: nav and routing

- [x] 11.1 Add `'simulador'` to the `Route` type in `src/lib/state/router.svelte.ts`
- [x] 11.2 Add `{ route: 'simulador', label: 'Simulador' }` to the `NAV` array in `App.svelte`
- [x] 11.3 Add route case in `App.svelte`: `{:else if router.route === 'simulador'}<Simulator />{:else}`
- [x] 11.4 Import `Simulator` in `App.svelte`

## 12. Help page: simulator formulas

- [x] 12.1 Add a "Simulador de Carteira" section to `src/pages/Help.svelte` (or whichever component renders the help content). Explain: each asset grows at its primary rate until maturity, then at its reinvestment rate until the horizon. The portfolio value is the sum. Show a worked example with one CDB.

## 13. Validation and polish

- [x] 13.1 Ensure `validateAsset` handles `reinvestRate` for simulator assets: reinvestment rate must obey the same bounds as the primary rate (≥ -100% for prefixado, sensible range for others).
- [x] 13.2 Edge case: horizon shorter than some asset maturities. Assets whose maturity exceeds the horizon use only their primary rate for the full projection. Verify `simAssetValueAt` handles `targetDate <= maturity` correctly for this case.
- [x] 13.3 Edge case: zero or negative horizon. Show validation error "O horizonte deve ser maior que zero".
- [x] 13.4 Verify "Copiar link" works on the simulator page and restores correctly. Test the full round-trip: fill assets + horizon → copy link → open in new tab → all fields match.
