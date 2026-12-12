import { useCallback, useEffect, useMemo, useReducer } from "react";
import { directorsOf } from "../lib/directors";
import { daySeed } from "../lib/shuffle";
import type { Filters, Title } from "../lib/types";
import { deckReducer, initDeck, resolveInitialFilters, type DeckAction, type DeckState } from "./deck";
import { readStored } from "./usePersistedState";

export const FILTERS_KEY = "tonight.filters.v1";

export function useDeck(titles: Title[]) {
  const directors = useMemo(() => directorsOf(titles), [titles]);
  const [state, dispatch] = useReducer(
    (s: DeckState, a: DeckAction) => deckReducer(titles, s, a),
    null,
    () => initDeck(titles, resolveInitialFilters(location.hash, readStored<Partial<Filters>>(FILTERS_KEY), directors), daySeed()),
  );

  // Persist filters; the URL is mirrored by useRoute.
  useEffect(() => {
    try {
      localStorage.setItem(FILTERS_KEY, JSON.stringify(state.filters));
    } catch {
      /* ignore */
    }
  }, [state.filters]);

  const setFilters = useCallback((filters: Partial<Filters>) => dispatch({ type: "setFilters", filters }), []);

  return {
    state,
    current: state.deck[state.index] as Title | undefined,
    dispatch,
    setFilters,
  };
}
