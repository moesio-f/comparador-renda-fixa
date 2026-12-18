import { afterEach, describe, expect, it, vi } from 'vitest';
import { addDays, buildTerm, today } from '../data/business-days';
import type { SimAsset } from '../state/types';
import { annualize } from './accrual';
import { computeAsset } from './result';
import { portfolioMetrics, simAssetValueAt } from './simulator';
import type { Indicators } from './types';

const ind: Indicators = { cdi: 0.1365, selic: 0.1365, ipcaByYear: { 2026: 0.0522, 2027: 0.043 } };
const termFn = (start: string, end: string) => buildTerm(start, end, {});

const from = today();

function asset(overrides: Partial<SimAsset> = {}): SimAsset {
  return {
    id: 'a',
    name: '',
    type: 'CDB',
    indexer: 'CDI_PCT',
    rate: 100,
    amount: 10_000,
    maturity: addDays(from, 365),
    incentivized: false,
    reinvestIndexer: 'CDI_PCT',
    reinvestRate: 100,
    ...overrides,
  };
}

function compute(a: SimAsset, indexer: SimAsset['indexer'], rate: number, amount: number, start: string, end: string) {
  const outcome = computeAsset(
    { type: a.type, indexer, rate: rate / 100, amount, incentivized: a.incentivized, startDate: start },
    termFn(start, end),
    ind,
  );
  if (!outcome.ok) throw new Error(outcome.error);
  return outcome.value;
}

afterEach(() => vi.useRealTimers());

describe('simAssetValueAt', () => {
  it('uses the primary rate until maturity and the reinvestment rate after it', () => {
    const a = asset({ maturity: addDays(from, 365) });
    const horizon = addDays(from, 730);

    const first = compute(a, a.indexer, a.rate!, a.amount!, from, a.maturity);
    const second = compute(a, a.reinvestIndexer, a.reinvestRate!, first.net, a.maturity, horizon);

    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(second.net, 8);
  });

  it('uses only the primary rate when maturity equals the horizon', () => {
    const horizon = addDays(from, 730);
    const a = asset({ maturity: horizon });

    const expected = compute(a, a.indexer, a.rate!, a.amount!, from, horizon);
    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(expected.net, 8);
  });

  it('uses only the primary rate when the horizon is before maturity', () => {
    const horizon = addDays(from, 365);
    const a = asset({ maturity: addDays(from, 730) });

    const expected = compute(a, a.indexer, a.rate!, a.amount!, from, horizon);
    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(expected.net, 8);
  });

  it('keeps incentivized DEB untaxed in both phases', () => {
    const a = asset({ type: 'DEB', incentivized: true, maturity: addDays(from, 365) });
    const horizon = addDays(from, 730);

    const first = compute(a, a.indexer, a.rate!, a.amount!, from, a.maturity);
    const second = compute(a, a.reinvestIndexer, a.reinvestRate!, first.net, a.maturity, horizon);
    expect(first.ir).toBe(0);
    expect(first.iof).toBe(0);
    expect(second.ir).toBe(0);
    expect(second.iof).toBe(0);

    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(second.net, 8);
  });

  it('primary exempt in 2026, reinvestment taxed in 2028', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 18, 12));
    const a = asset({ type: 'LCA', maturity: '2028-01-01', reinvestIndexer: 'CDI_PCT', reinvestRate: 100 });
    const horizon = '2030-01-01';
    const from = today();

    const first = compute(a, a.indexer, a.rate!, a.amount!, from, a.maturity);
    const second = compute(a, a.reinvestIndexer, a.reinvestRate!, first.net, a.maturity, horizon);
    expect(first.ir).toBe(0);
    expect(second.irRate).toBe(0.05);
    expect(second.ir).toBeCloseTo(second.grossGain * 0.05, 10);

    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(second.net, 8);
  });

  it('both phases taxed at 5% from 2027', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 1, 12));
    const a = asset({ type: 'LCA', maturity: '2029-01-01', reinvestRate: 100 });
    const horizon = '2031-01-01';
    const from = today();

    const first = compute(a, a.indexer, a.rate!, a.amount!, from, a.maturity);
    const second = compute(a, a.reinvestIndexer, a.reinvestRate!, first.net, a.maturity, horizon);
    expect(first.irRate).toBe(0.05);
    expect(second.irRate).toBe(0.05);
    expect(first.ir).toBeCloseTo(first.grossGain * 0.05, 10);
    expect(second.ir).toBeCloseTo(second.grossGain * 0.05, 10);

    const outcome = simAssetValueAt(a, horizon, termFn, ind);
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.value).toBeCloseTo(second.net, 8);
  });

  it('keeps incentivized DEB exempt after reinvestment in 2028', () => {
    const a = asset({ type: 'DEB', incentivized: true, maturity: '2028-01-01', reinvestRate: 100 });
    const horizon = '2030-01-01';

    const first = compute(a, a.indexer, a.rate!, a.amount!, '2027-06-01', a.maturity);
    const second = compute(a, a.reinvestIndexer, a.reinvestRate!, first.net, a.maturity, horizon);
    expect(first.ir).toBe(0);
    expect(second.ir).toBe(0);
  });
});

describe('portfolioMetrics', () => {
  it('sums two assets and annualizes the total net over the horizon', () => {
    const horizon = addDays(from, 1460);
    const cdb = asset({ id: 'cdb', amount: 10_000, maturity: addDays(from, 365) });
    const lci = asset({ id: 'lci', type: 'LCI', rate: 90, amount: 20_000, maturity: horizon, reinvestRate: 90 });

    const metrics = portfolioMetrics([cdb, lci], horizon, termFn, ind);
    if (!metrics) throw new Error('expected metrics');

    const cdbFirst = compute(cdb, cdb.indexer, cdb.rate!, cdb.amount!, from, cdb.maturity);
    const cdbSecond = compute(cdb, cdb.reinvestIndexer, cdb.reinvestRate!, cdbFirst.net, cdb.maturity, horizon);
    const lciFirst = compute(lci, lci.indexer, lci.rate!, lci.amount!, from, horizon);

    expect(metrics.invested).toBe(30_000);
    expect(metrics.net).toBeCloseTo(cdbSecond.net + lciFirst.net, 6);
    expect(metrics.ir).toBeCloseTo(cdbFirst.ir + cdbSecond.ir + lciFirst.ir, 6);
    expect(metrics.iof).toBeCloseTo(cdbFirst.iof + cdbSecond.iof + lciFirst.iof, 6);
    expect(metrics.netGain).toBeCloseTo(metrics.net - 30_000, 6);
    expect(metrics.netAnnualRate).toBeCloseTo(
      annualize(metrics.net / metrics.invested, termFn(from, horizon).businessDays),
      10,
    );
  });
});
