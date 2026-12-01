import { buildTerm, daysBetween, today, yearsSpanned, addDays } from '../data/business-days';
import { readCache, writeCache } from '../data/cache';
import type { Indicators, Term } from '../engine/types';
import { market } from './market.svelte';
import { router } from './router.svelte';
import { defaultState, type AppState, type Asset } from './types';
import { decodeState, encodeState } from './url';

const STATE_KEY = 'state';

/** Fills the simulator slice of state saved before it existed. */
function normalized(state: AppState): AppState {
  return state.simulator ? state : { ...state, simulator: defaultState().simulator };
}

class App {
  state = $state<AppState>(defaultState());
  /** A shared link opened while the user had a saved comparison of their own. */
  pendingLink = $state<{ saved: AppState } | null>(null);
  toast = $state<string | null>(null);
  readonly today = today();

  /** Indicators used in calculations: manual overrides win over fetched values. */
  indicators: Indicators = $derived({
    cdi: this.state.overrides.cdi ?? market.cdi.value?.value ?? null,
    selic: this.state.overrides.selic ?? market.selic.value?.value ?? null,
    ipcaByYear: { ...market.focus.value?.byYear, ...this.state.overrides.ipcaByYear },
  });

  init() {
    const saved = readCache<AppState>(STATE_KEY)?.value ?? null;
    // URLSearchParams turns "+" into a space; lz-string output uses "+".
    const shared = router.params.get('s')?.replace(/ /g, '+');

    if (shared === undefined) {
      this.state = saved ? normalized(saved) : defaultState();
      return;
    }

    router.removeParam('s');
    const linked = decodeState(shared);
    if (!linked) {
      this.state = saved ? normalized(saved) : defaultState();
      this.notify('Link inválido');
      return;
    }

    this.state = linked;
    if (saved && JSON.stringify(normalized(saved)) !== JSON.stringify(linked)) {
      this.pendingLink = { saved: normalized(saved) };
    } else this.save();
  }

  /** Answers the "replace your saved comparison?" prompt. */
  resolveLink(replace: boolean) {
    if (!this.pendingLink) return;
    if (!replace) this.state = this.pendingLink.saved;
    this.pendingLink = null;
    this.save();
  }

  save() {
    // Hold off while the user decides whether a shared link replaces their saved state.
    if (!this.pendingLink) writeCache(STATE_KEY, $state.snapshot(this.state));
  }

  shareUrl(): string {
    return `${location.origin}${location.pathname}#/${router.route}?s=${encodeState($state.snapshot(this.state))}`;
  }

  notify(message: string) {
    this.toast = message;
    setTimeout(() => {
      if (this.toast === message) this.toast = null;
    }, 2500);
  }

  /** Term between two ISO dates, exact when that span's holidays are loaded. */
  termBetween(start: string, end: string): Term {
    return buildTerm(start, end, market.holidays);
  }

  /** Term from today to an ISO date. */
  termTo(end: string): Term {
    return this.termBetween(this.today, end);
  }

  termOfDays(days: number): Term {
    return this.termTo(addDays(this.today, days));
  }

  daysTo(end: string): number {
    return daysBetween(this.today, end);
  }

  /** Every year that some input reaches, for holiday loading. */
  yearsInUse(): number[] {
    const ends = [
      ...this.state.assets.map((a) => a.maturity),
      ...this.state.simulator.assets.map((a) => a.maturity),
      addDays(this.today, Math.max(0, this.state.simulator.horizon) * 365),
      addDays(this.today, Math.max(1080, this.state.equivalence.days ?? 0)),
      addDays(this.today, this.state.breakeven.days ?? 0),
    ];
    const years = new Set<number>();
    for (const end of ends) {
      if (end > this.today) yearsSpanned(this.today, end).forEach((y) => years.add(y));
    }
    return [...years];
  }

  addAsset(asset?: Partial<Asset>) {
    this.state.assets.push({
      id: crypto.randomUUID(),
      name: '',
      type: 'CDB',
      indexer: 'CDI_PCT',
      rate: 100,
      amount: 10_000,
      maturity: addDays(this.today, 730),
      incentivized: false,
      ...asset,
    });
  }

  duplicateAsset(id: string) {
    const i = this.state.assets.findIndex((a) => a.id === id);
    if (i < 0) return;
    const copy = { ...$state.snapshot(this.state.assets[i]!), id: crypto.randomUUID() };
    this.state.assets.splice(i + 1, 0, copy);
  }

  removeAsset(id: string) {
    this.state.assets = this.state.assets.filter((a) => a.id !== id);
  }

  addSimAsset() {
    const maturity = addDays(this.today, this.state.simulator.horizon * 365);
    this.state.simulator.assets.push({
      id: crypto.randomUUID(),
      name: '',
      type: 'CDB',
      indexer: 'CDI_PCT',
      rate: 100,
      amount: 10_000,
      maturity,
      incentivized: false,
      reinvestIndexer: 'CDI_PCT',
      reinvestRate: 100,
    });
  }

  duplicateSimAsset(id: string) {
    const i = this.state.simulator.assets.findIndex((a) => a.id === id);
    if (i < 0) return;
    const copy = { ...$state.snapshot(this.state.simulator.assets[i]!), id: crypto.randomUUID() };
    this.state.simulator.assets.splice(i + 1, 0, copy);
  }

  removeSimAsset(id: string) {
    this.state.simulator.assets = this.state.simulator.assets.filter((a) => a.id !== id);
  }
}

export const app = new App();
