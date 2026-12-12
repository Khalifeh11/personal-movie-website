import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { defaultDirFor, defaultSort, scopeLabel, scopeTitles, searchTitles, sortTitles, type Scope, type SortDir, type SortKey } from "../lib/browse";
import { matches } from "../lib/filters";
import { countLabel } from "../lib/moodTiles";
import { moodAccent } from "../lib/moods";
import type { Filters, Title } from "../lib/types";
import { usePersistedState } from "../state/usePersistedState";
import { loadView, saveView } from "../state/viewState";
import { EmptyState } from "./EmptyState";
import { FilmGrid } from "./FilmGrid";
import { FilmRow } from "./FilmRow";
import { SortMenu } from "./SortMenu";
import { TitleCard } from "./TitleCard";
import { action } from "./ui/actionClass";
import { MoodDot } from "./ui/MoodDot";
import { VIEW_KEY, ViewToggle, type View } from "./ui/ViewToggle";

interface BrowsePageProps {
  scope: Scope;
  /** Route path (`routeKey`) under which sort, search and scroll are kept for Back/Forward. */
  viewKey: string;
  titles: Title[];
  filters: Filters;
  onTrailer: (t: Title) => void;
  /** The page above supplies the header (the Decades band): no top padding, title, count or mood hue; just the controls. */
  headless?: boolean;
}

const control =
  "rounded-full border border-white/25 bg-transparent px-3.5 py-2 font-ui text-xs text-fg-2 outline-none focus:border-fg";

/** A mood, director, shelf or decade page: header (or band), sort/search controls and the rows. Keyed by scope. */
export function BrowsePage({ scope, viewKey, titles, filters, onTrailer, headless }: BrowsePageProps) {
  // Arriving by Back/Forward restores the view you left; a fresh navigation cleared it, so defaults.
  const [saved] = useState(() => loadView(viewKey));
  const [sort, setSort] = useState<SortKey>(saved?.sort ?? defaultSort(scope));
  const [dir, setDir] = useState<SortDir>(saved?.dir ?? defaultDirFor(scope, saved?.sort ?? defaultSort(scope)));
  const [query, setQuery] = useState(saved?.query ?? "");
  const [layout, setLayout] = usePersistedState<View>(VIEW_KEY, "list");
  // The title card: opened from a poster/title click or a grid cell; a route change unmounts the page and so closes it.
  const [cardFor, setCardFor] = useState<Title | null>(null);
  const latest = useRef({ sort, dir, query });
  useLayoutEffect(() => {
    latest.current = { sort, dir, query };
  });
  useLayoutEffect(() => {
    scrollTo(0, loadView(viewKey)?.scrollY ?? 0);
    // Cleanup runs before the next page's layout effect, so scrollY is still this page's.
    return () => saveView(viewKey, { ...latest.current, scrollY });
  }, [viewKey]);
  const mood = scope.kind === "mood" ? scope.mood : null;
  const accent = mood ? moodAccent(mood) : "#FFFFFF";

  const rows = useMemo(() => {
    const pool = scopeTitles(titles, scope).filter((t) => matches(t, filters));
    return sortTitles(searchTitles(pool, query), sort, dir);
  }, [titles, scope, filters, query, sort, dir]);

  return (
    <main className={`overflow-x-clip px-5 pb-16 md:px-11 ${headless ? "pt-6" : "pt-24 md:pt-32"}`}>
      <header className="relative mb-6 flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        {/* The mood's hue, bleeding in from the page's top-left corner. Director pages stay neutral. */}
        {mood && !headless && (
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-5 -top-24 bottom-0 md:-inset-x-11 md:-top-32"
            style={{ background: `radial-gradient(60% 100% at 0% 100%, color-mix(in srgb, ${accent} 22%, transparent), transparent)` }}
          />
        )}
        {!headless && (
          <div className="relative">
            <h1 className="font-display text-5xl uppercase leading-[0.9] md:text-7xl">{scopeLabel(scope)}</h1>
            <p className="mt-3 flex items-center gap-2 font-ui text-[11px] uppercase tracking-ui text-fg-3">
              {mood && <MoodDot slug={mood} />}
              {countLabel(rows.length)}
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle value={layout} onChange={setLayout} />
          <SortMenu
            value={sort}
            onChange={(key) => {
              setSort(key);
              setDir(defaultDirFor(scope, key));
            }}
            className={control}
          />
          <button
            type="button"
            aria-label={dir === "asc" ? "Ascending" : "Descending"}
            title={dir === "asc" ? "Ascending" : "Descending"}
            onClick={() => setDir(dir === "asc" ? "desc" : "asc")}
            className={`${control} hover:border-fg hover:text-fg`}
          >
            {dir === "asc" ? "↑" : "↓"}
          </button>
          {scope.kind !== "search" && <input
            type="search"
            aria-label="Search"
            placeholder="Title, director, genre…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${control} w-52`}
          />}
        </div>
      </header>
      {rows.length === 0 ? (
        <EmptyState hint="Clear the search or loosen the filters." />
      ) : layout === "grid" ? (
        <FilmGrid titles={rows} accent={accent} onOpen={setCardFor} />
      ) : (
        rows.map((t, i) => (
          <FilmRow
            key={t.id}
            n={i + 1}
            title={t}
            onOpen={setCardFor}
            actions={
              <>
                {t.trailerKey && <button type="button" onClick={() => onTrailer(t)} className={action}>▶ Trailer</button>}
                <a href={t.imdbUrl} target="_blank" rel="noreferrer" className={action}>IMDb ↗</a>
              </>
            }
          />
        ))
      )}
      <TitleCard title={cardFor} onClose={() => setCardFor(null)} onTrailer={onTrailer} />
    </main>
  );
}
