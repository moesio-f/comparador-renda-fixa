import { today } from '../data/business-days';
import type { Direction, EquivalenceIndexer } from '../engine/equivalence';
import { defaultEquivalenceCounterpart } from '../engine/tax-rules';
import type { AssetType, EquivalenceCounterpart, Indexer } from '../engine/types';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  indexer: Indexer;
  /** Percent as typed: 110 for 110% of CDI, 12.5 for 12,5% a.a. */
  rate: number | null;
  amount: number | null;
  /** ISO date. */
  maturity: string;
  incentivized: boolean;
}

/** Comparator asset plus the two fields the simulator needs after maturity. */
export type SimAsset = Asset & {
  reinvestIndexer: Indexer;
  reinvestRate: number | null;
};

export interface SimulatorInputs {
  /** Years. */
  horizon: number;
  assets: SimAsset[];
}

export interface EquivalenceInputs {
  direction: Direction;
  counterpart: EquivalenceCounterpart;
  indexer: EquivalenceIndexer;
  rate: number | null;
  days: number | null;
}

export interface BreakevenInputs {
  fixedRate: number | null;
  ipcaSpread: number | null;
  days: number | null;
}

/** Manual indicator values, as fractions. */
export interface Overrides {
  cdi?: number;
  selic?: number;
  ipcaByYear?: Record<number, number>;
}

export interface AppState {
  assets: Asset[];
  simulator: SimulatorInputs;
  equivalence: EquivalenceInputs;
  breakeven: BreakevenInputs;
  overrides: Overrides;
}

export function defaultState(date = today()): AppState {
  return {
    assets: [],
    simulator: { horizon: 5, assets: [] },
    equivalence: {
      direction: 'taxed-to-exempt',
      counterpart: defaultEquivalenceCounterpart(date),
      indexer: 'CDI_PCT',
      rate: 100,
      days: 730,
    },
    breakeven: { fixedRate: 13, ipcaSpread: 7, days: 1095 },
    overrides: {},
  };
}

export function normalizeState(state: AppState, date = today()): AppState {
  const equivalence = state.equivalence;
  const counterpart = equivalence.counterpart;
  return {
    ...state,
    simulator: state.simulator ?? defaultState(date).simulator,
    equivalence: {
      ...equivalence,
      counterpart:
        counterpart === 'exempt' || counterpart === 'fixed5' ? counterpart : defaultEquivalenceCounterpart(date),
    },
    overrides: state.overrides ?? {},
  };
}
