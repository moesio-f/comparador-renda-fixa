import { compressToEncodedURIComponent } from 'lz-string';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultState, normalizeState, type AppState, type SimAsset } from './types';
import { decodeState, encodeState } from './url';

afterEach(() => vi.useRealTimers());

const state: AppState = {
  ...defaultState(),
  assets: [
    {
      id: 'a1',
      name: '',
      type: 'CDB',
      indexer: 'CDI_PCT',
      rate: 110,
      amount: 10000,
      maturity: '2028-10-14',
      incentivized: false,
    },
  ],
  overrides: { cdi: 0.12 },
};

describe('shareable URL state', () => {
  it('round-trips', () => {
    expect(decodeState(encodeState(state))).toEqual(state);
  });

  it('round-trips simulator assets and horizon', () => {
    const simAsset: SimAsset = {
      id: 's1',
      name: 'Carteira',
      type: 'CDB',
      indexer: 'CDI_PCT',
      rate: 110,
      amount: 15000,
      maturity: '2029-01-10',
      incentivized: false,
      reinvestIndexer: 'IPCA_PLUS',
      reinvestRate: 6,
    };
    const withSimulator: AppState = {
      ...defaultState(),
      simulator: { horizon: 10, assets: [simAsset] },
    };
    expect(decodeState(encodeState(withSimulator))).toEqual(withSimulator);
  });

  it('stays URL-safe', () => {
    expect(encodeState(state)).toMatch(/^[A-Za-z0-9+\-$]+$/);
  });

  it('rejects garbage', () => {
    expect(decodeState('not-a-payload')).toBeNull();
  });

  it('rejects unknown versions', () => {
    expect(decodeState(compressToEncodedURIComponent(JSON.stringify({ ...state, v: 99 })))).toBeNull();
  });

  it('round-trips the equivalence counterpart choice', () => {
    const chosen: AppState = {
      ...state,
      equivalence: { ...state.equivalence, counterpart: 'fixed5' },
    };
    expect(decodeState(encodeState(chosen))).toEqual(chosen);
  });

  it('defaults missing counterpart by the current date when decoding an old link', () => {
    const { counterpart: _missing, ...oldEquivalence } = state.equivalence;
    const encoded = compressToEncodedURIComponent(
      JSON.stringify({ v: 1, ...state, equivalence: oldEquivalence }),
    );

    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 18, 12));
    expect(decodeState(encoded)?.equivalence.counterpart).toBe('exempt');

    vi.setSystemTime(new Date(2027, 0, 1, 12));
    expect(decodeState(encoded)?.equivalence.counterpart).toBe('fixed5');
  });

  it('defaults missing counterpart in saved state by date without overwriting explicit choices', () => {
    const { counterpart: _missing, ...oldEquivalence } = state.equivalence;
    const oldState = { ...state, equivalence: oldEquivalence } as AppState;

    expect(normalizeState(oldState, '2026-12-18').equivalence.counterpart).toBe('exempt');
    expect(normalizeState(oldState, '2027-01-01').equivalence.counterpart).toBe('fixed5');

    const explicit: AppState = {
      ...state,
      equivalence: { ...state.equivalence, counterpart: 'exempt' },
    };
    expect(normalizeState(explicit, '2027-01-01').equivalence.counterpart).toBe('exempt');
    const explicitFixed: AppState = {
      ...state,
      equivalence: { ...state.equivalence, counterpart: 'fixed5' },
    };
    expect(normalizeState(explicitFixed, '2026-12-18').equivalence.counterpart).toBe('fixed5');
  });

  it('defaults the empty state counterpart by date', () => {
    expect(defaultState('2026-12-18').equivalence.counterpart).toBe('exempt');
    expect(defaultState('2027-01-01').equivalence.counterpart).toBe('fixed5');
  });
});
