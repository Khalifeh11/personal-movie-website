import { buildDeck } from "../lib/filters";
import { parseQuery } from "../lib/hash";
import { parseRoute } from "../lib/route";
import type { Filters, Title } from "../lib/types";

export interface DeckState {
  filters: Filters;
  deck: Title[];
  index: number;
  seed: number;
}

export type DeckAction =
  | { type: "setFilters"; filters: Partial<Filters> }
  | { type: "next" }
  | { type: "prev" }
  | { type: "jump"; id: string };

export const DEFAULT_FILTERS: Filters = { type: "all", runtime: "any" };

export function initDeck(titles: Title[], filters: Filters, seed: number): DeckState {
  return { filters, deck: buildDeck(titles, filters, seed), index: 0, seed };
}

/** Rebuild the deck, keeping the current title in view if it survives. */
function rebuild(titles: Title[], s: DeckState, filters: Filters): DeckState {
  const currentId = s.deck[s.index]?.id;
  const deck = buildDeck(titles, filters, s.seed);
  const kept = deck.findIndex((t) => t.id === currentId);
  return { ...s, filters, deck, index: kept >= 0 ? kept : 0 };
}

export function deckReducer(titles: Title[], s: DeckState, a: DeckAction): DeckState {
  const n = s.deck.length;
  switch (a.type) {
    case "next":
      return n ? { ...s, index: (s.index + 1) % n } : s;
    case "prev":
      return n ? { ...s, index: (s.index - 1 + n) % n } : s;
    case "jump": {
      const i = s.deck.findIndex((t) => t.id === a.id);
      return i >= 0 ? { ...s, index: i } : s;
    }
    case "setFilters":
      return rebuild(titles, s, { ...s.filters, ...a.filters });
  }
}

/** URL hash wins, then what was stored last time, then defaults. Invalid values are dropped. */
export function resolveInitialFilters(
  hash: string,
  stored: Partial<Filters> | null,
  directors: readonly string[] = [],
): Filters {
  const fromStored = stored
    ? parseQuery(String(new URLSearchParams({ type: String(stored.type ?? ""), rt: String(stored.runtime ?? "") })))
    : {};
  return { ...DEFAULT_FILTERS, ...fromStored, ...parseRoute(hash, directors).filters };
}
