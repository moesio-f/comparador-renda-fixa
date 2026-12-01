<script lang="ts">
  import { addDays } from '../lib/data/business-days';
  import { portfolioMetrics, portfolioSeries, type TermFn } from '../lib/engine/simulator';
  import { app } from '../lib/state/app.svelte';
  import { simAssetRow } from '../lib/state/results';
  import AssetCard from '../lib/ui/AssetCard.svelte';
  import NumberInput from '../lib/ui/NumberInput.svelte';
  import PortfolioChart from '../lib/ui/PortfolioChart.svelte';
  import PortfolioSummary from '../lib/ui/PortfolioSummary.svelte';

  let expandedId = $state<string | null>(null);

  const rows = $derived(app.state.simulator.assets.map((a, i) => simAssetRow(app, a, i)));
  const horizonError = $derived(
    app.state.simulator.horizon <= 0 ? 'O horizonte deve ser maior que zero' : null,
  );
  const horizonDate = $derived(addDays(app.today, Math.max(0, app.state.simulator.horizon) * 365));
  const simAssets = $derived(rows.filter((r) => r.outcome?.ok).map((r) => r.asset));
  const termFn: TermFn = (start, end) => app.termBetween(start, end);

  const series = $derived(
    !horizonError && simAssets.length
      ? portfolioSeries(simAssets, horizonDate, termFn, app.indicators)
      : null,
  );
  const metrics = $derived(
    !horizonError && simAssets.length
      ? portfolioMetrics(simAssets, horizonDate, termFn, app.indicators)
      : null,
  );

  function add() {
    app.addSimAsset();
    expandedId = app.state.simulator.assets.at(-1)!.id;
  }

  function setHorizon(value: number | null) {
    app.state.simulator.horizon = value === null ? 0 : Math.min(50, Math.round(value));
  }
</script>

<div class="layout">
  <section class="assets" aria-labelledby="simulador-ativos">
    <header class="head">
      <h2 id="simulador-ativos">Ativos</h2>
      {#if rows.length > 0}
        <button class="btn primary" onclick={add}>Adicionar ativo</button>
      {/if}
    </header>

    <div class="horizon card">
      <label class="field">
        <span>Horizonte da simulação</span>
        <NumberInput
          value={app.state.simulator.horizon}
          onvalue={setHorizon}
          decimals={0}
          suffix="anos"
          invalid={!!horizonError}
          describedby={horizonError ? 'horizonte-erro' : 'horizonte-dica'}
        />
        {#if horizonError}
          <span class="error" id="horizonte-erro">{horizonError}</span>
        {:else}
          <span class="hint" id="horizonte-dica">Some ativos podem vencer antes do fim do horizonte.</span>
        {/if}
      </label>
    </div>

    {#if rows.length === 0}
      <div class="empty card">
        <p class="empty-title">Sua carteira está vazia</p>
        <p>
          Adicione os títulos que você pretende manter e reinvestir. Cada ativo rende pela taxa principal até o
          vencimento e pela taxa de reinvestimento até o horizonte.
        </p>
        <button class="btn primary" onclick={add}>Adicionar ativo</button>
      </div>
    {:else}
      <div class="list">
        {#each rows as row (row.asset.id)}
          <AssetCard
            {row}
            expanded={expandedId === row.asset.id}
            ontoggle={() => (expandedId = expandedId === row.asset.id ? null : row.asset.id)}
            simulator={true}
          />
        {/each}
      </div>
    {/if}
  </section>

  {#if rows.length > 0 && !horizonError}
    <section class="results" aria-labelledby="simulador-resultado">
      <header class="head">
        <h2 id="simulador-resultado">Projeção no horizonte</h2>
      </header>
      {#if metrics}<PortfolioSummary {metrics} />{/if}
      {#if series && series.perAsset.length > 0}
        <PortfolioChart series={series.perAsset} total={series.total} />
      {:else}
        <p class="hint">Corrija os campos dos ativos para ver a projeção.</p>
      {/if}
    </section>
  {/if}
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
    gap: 24px;
    align-items: start;
  }

  @media (max-width: 960px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 36px;
  }

  .head h2 {
    font-size: 16px;
  }

  .horizon {
    padding: 14px;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .empty {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .empty p {
    margin: 0;
    color: var(--text-2);
  }

  .empty .empty-title {
    color: var(--text);
    font-weight: 600;
  }

  .empty .btn {
    margin-top: 8px;
  }

  .hint {
    margin: 0;
    font-size: 13px;
    color: var(--text-3);
  }
</style>
