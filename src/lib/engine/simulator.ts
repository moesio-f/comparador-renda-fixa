import { addMonths, today } from '../data/business-days';
import { assetLabel } from '../labels';
import type { SeriesPoint } from '../state/results';
import type { SimAsset } from '../state/types';
import type { Series } from '../ui/GrowthChart.svelte';
import { annualize } from './accrual';
import { computeAsset, type AssetInput, type AssetResult, type Outcome } from './result';
import type { Indicators, Term } from './types';

/** Builds a Term between two ISO dates, using the app's holiday data. */
export type TermFn = (start: string, end: string) => Term;

export interface PortfolioMetrics {
  invested: number;
  gross: number;
  net: number;
  netGain: number;
  ir: number;
  iof: number;
  custody: number;
  /** Net annual rate, 252 basis. */
  netAnnualRate: number;
}

function primaryInput(asset: SimAsset, startDate: string): AssetInput {
  return {
    type: asset.type,
    indexer: asset.indexer,
    rate: asset.rate! / 100,
    amount: asset.amount!,
    incentivized: asset.incentivized,
    startDate,
  };
}

function reinvestInput(asset: SimAsset, amount: number, startDate: string): AssetInput {
  return {
    type: asset.type,
    indexer: asset.reinvestIndexer,
    rate: asset.reinvestRate! / 100,
    amount,
    incentivized: asset.incentivized,
    startDate,
  };
}

/** One phase before maturity, an optional second one reinvested after it. */
function phases(
  asset: SimAsset,
  targetDate: string,
  termFn: TermFn,
  ind: Indicators,
): Outcome<{ first: AssetResult; second: AssetResult | null }> {
  if (asset.rate === null) return { ok: false, error: 'Informe a taxa' };
  if (asset.amount === null || asset.amount <= 0) return { ok: false, error: 'O valor investido deve ser maior que zero' };
  const from = today();

  // At or before maturity the asset never reinvests.
  if (targetDate <= asset.maturity) {
    const first = computeAsset(primaryInput(asset, from), termFn(from, targetDate), ind);
    return first.ok ? { ok: true, value: { first: first.value, second: null } } : first;
  }

  const first = computeAsset(primaryInput(asset, from), termFn(from, asset.maturity), ind);
  if (!first.ok) return first;
  if (asset.reinvestRate === null) return { ok: false, error: 'Informe a taxa de reinvestimento' };
  const second = computeAsset(reinvestInput(asset, first.value.net, asset.maturity), termFn(asset.maturity, targetDate), ind);
  return second.ok ? { ok: true, value: { first: first.value, second: second.value } } : second;
}

/** Net value of one simulator asset at `targetDate`, primary rate until maturity and reinvestment after. */
export function simAssetValueAt(
  asset: SimAsset,
  targetDate: string,
  termFn: TermFn,
  ind: Indicators,
): Outcome<number> {
  const outcome = phases(asset, targetDate, termFn, ind);
  if (!outcome.ok) return outcome;
  return { ok: true, value: (outcome.value.second ?? outcome.value.first).net };
}

/** Portfolio net value month by month from today to the horizon, plus one series per valid asset. */
export function portfolioSeries(
  simAssets: SimAsset[],
  horizonDate: string,
  termFn: TermFn,
  ind: Indicators,
): { total: SeriesPoint[]; perAsset: Series[] } {
  const from = today();
  const dates: string[] = [from];
  for (let k = 1; ; k++) {
    const d = addMonths(from, k);
    if (d >= horizonDate) break;
    dates.push(d);
  }
  if (horizonDate > from) dates.push(horizonDate);

  const perAsset: Series[] = [];
  for (const [index, asset] of simAssets.entries()) {
    const points: SeriesPoint[] = [];
    for (const date of dates) {
      const value = simAssetValueAt(asset, date, termFn, ind);
      if (!value.ok) {
        points.length = 0;
        break;
      }
      points.push({ date, net: value.value });
    }
    if (points.length === dates.length) perAsset.push({ label: assetLabel(asset), index, points });
  }

  const total = dates.map((date, i) => ({
    date,
    net: perAsset.reduce((sum, s) => sum + s.points[i]!.net, 0),
  }));
  return { total, perAsset };
}

/** Aggregated portfolio result at the horizon, or null if any asset cannot be computed. */
export function portfolioMetrics(
  simAssets: SimAsset[],
  horizonDate: string,
  termFn: TermFn,
  ind: Indicators,
): PortfolioMetrics | null {
  const from = today();
  if (horizonDate <= from) return null;

  let invested = 0;
  let gross = 0;
  let net = 0;
  let ir = 0;
  let iof = 0;
  let custody = 0;

  for (const asset of simAssets) {
    const outcome = phases(asset, horizonDate, termFn, ind);
    if (!outcome.ok) return null;
    const { first, second } = outcome.value;
    const last = second ?? first;
    invested += first.invested;
    gross += last.gross;
    net += last.net;
    ir += first.ir + (second?.ir ?? 0);
    iof += first.iof + (second?.iof ?? 0);
    custody += first.custody + (second?.custody ?? 0);
  }

  if (invested <= 0) return null;
  return {
    invested,
    gross,
    net,
    netGain: net - invested,
    ir,
    iof,
    custody,
    netAnnualRate: annualize(net / invested, termFn(from, horizonDate).businessDays),
  };
}
