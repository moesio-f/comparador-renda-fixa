import { grossFactor, rateForFactor } from './accrual';
import { type Outcome, attempt, taxes } from './result';
import { FIXED_IR_RATE } from './tax-rules';
import type { EquivalenceCounterpart, Indexer, Indicators, Term } from './types';

export type Direction = 'taxed-to-exempt' | 'exempt-to-taxed';

export type EquivalenceIndexer = Extract<Indexer, 'PRE' | 'CDI_PCT' | 'IPCA_PLUS'>;

export interface Equivalence {
  /** Rate that delivers the same net value at maturity. */
  exact: number;
  shortcut: number;
  irRate: number;
  iofRate: number;
  counterpartIrRate: number;
}

export function equivalentRate(
  direction: Direction,
  counterpart: EquivalenceCounterpart,
  indexer: EquivalenceIndexer,
  rate: number,
  term: Term,
  ind: Indicators,
): Outcome<Equivalence> {
  return attempt(() => {
    const factor = grossFactor(indexer, rate, term, ind);
    // A gain of 1 just reads the bracket rates for this term.
    const { irRate, iofRate } = taxes(1, term.calendarDays, 'taxed');
    const keptTaxed = (1 - iofRate) * (1 - irRate);
    const keptCounterpart = counterpart === 'fixed5' ? 1 - FIXED_IR_RATE : 1;
    const keptSource = direction === 'taxed-to-exempt' ? keptTaxed : keptCounterpart;
    const keptTarget = direction === 'taxed-to-exempt' ? keptCounterpart : keptTaxed;

    const target = 1 + (factor - 1) * (keptSource / keptTarget);
    return {
      exact: rateForFactor(indexer, target, term, ind),
      shortcut: rate * (keptSource / keptTarget),
      irRate,
      iofRate,
      counterpartIrRate: counterpart === 'fixed5' ? FIXED_IR_RATE : 0,
    };
  });
}
