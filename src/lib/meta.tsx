import type { ReactNode } from "react";
import type { MoodSlug, Title } from "./types";

/** Genres then moods for a `Joined` line; "Feels:" rides with the first mood so it never ends a line. */
export function metaItems(t: Title, mood: (m: MoodSlug) => ReactNode): ReactNode[] {
  const genres: ReactNode[] = t.genres.length ? t.genres.slice(0, 3) : ["—"];
  const moods = t.moods.map((m, i) => (i === 0 ? <>Feels: {mood(m)}</> : mood(m)));
  return [...genres, ...moods];
}
