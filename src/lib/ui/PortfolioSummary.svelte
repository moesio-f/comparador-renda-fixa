<script lang="ts">
  import type { PortfolioMetrics } from '../engine/simulator';
  import { formatCurrency, formatPercent } from '../format';

  let { metrics }: { metrics: PortfolioMetrics } = $props();

  const items = $derived([
    { label: 'Total investido', value: formatCurrency(metrics.invested) },
    { label: 'Valor bruto', value: formatCurrency(metrics.gross) },
    { label: 'Valor líquido', value: formatCurrency(metrics.net) },
    { label: 'Rendimento líquido', value: formatCurrency(metrics.netGain) },
    { label: 'IR total', value: formatCurrency(metrics.ir) },
    ...(metrics.iof > 0 ? [{ label: 'IOF total', value: formatCurrency(metrics.iof) }] : []),
    ...(metrics.custody > 0 ? [{ label: 'Custódia total', value: formatCurrency(metrics.custody) }] : []),
    { label: 'Retorno líquido a.a.', value: formatPercent(metrics.netAnnualRate) },
  ]);
</script>

<section class="summary card" aria-label="Resumo da carteira no horizonte">
  {#each items as item (item.label)}
    <div class="metric">
      <span class="label">{item.label}</span>
      <span class="value num">{item.value}</span>
    </div>
  {/each}
</section>

<style>
  .summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 16px;
    padding: 16px;
  }

  .metric {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .label {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-3);
  }

  .value {
    font-size: 16px;
    font-weight: 600;
  }
</style>
