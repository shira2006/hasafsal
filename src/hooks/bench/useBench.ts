import { useEffect, useState } from "react";
import { fetchItemById } from "../../lib/items";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import { isBenchId } from "../../lib/routes";
import type { Item } from "../../types";

/** `missing`: the bench is gone (or the URL is not a bench id). `failed`: we could not load it (the toast says why). */
export type BenchState = { status: "loading" } | { status: "found"; bench: Item } | { status: "missing" } | { status: "failed" };

interface Source {
  /** The benches on the map right now: if the bench is there, it shows instantly (no loading). */
  benchesById: Map<string, Item>;
  /** Called with a bench that was loaded by id, so its heart appears on the map. */
  rememberBench: (bench: Item) => void;
}

type Loaded = { benchId: string; outcome: Item | "missing" | "failed" };

/**
 * The bench a URL points at (`/b/<id>`).
 * - It is taken from the map's list when it is there, so tapping a heart opens at once.
 * - Otherwise (opened from a shared link, or the bench is outside the visible area) it is loaded by id.
 * - A copy is kept while the panel is open, so panning the map away does not make the panel disappear.
 *   (Benches never change in place: updating one creates a new bench. So a copy cannot go out of date.)
 */
export function useBench(benchId: string | undefined, { benchesById, rememberBench }: Source): BenchState {
  const fromList = benchId ? benchesById.get(benchId) : undefined;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const loadedForThisBench = loaded?.benchId === benchId ? loaded : null;

  // Keep a copy of the bench while it is in the list
  useEffect(() => {
    if (benchId && fromList) setLoaded({ benchId, outcome: fromList });
  }, [benchId, fromList]);

  // Not in the list and no copy yet: load it by id
  const hasCopy = loadedForThisBench !== null;
  useEffect(() => {
    if (!isBenchId(benchId) || fromList || hasCopy) return;
    let isStale = false;
    fetchItemById(benchId)
      .then((bench) => {
        if (isStale) return;
        if (bench) rememberBench(bench);
        setLoaded({ benchId, outcome: bench ?? "missing" });
      })
      .catch((error) => {
        if (isStale) return;
        toast.error(friendlyError(error, MESSAGES.openSharedBenchFailed));
        setLoaded({ benchId, outcome: "failed" });
      });
    return () => {
      isStale = true;
    };
  }, [benchId, fromList, hasCopy, rememberBench]);

  const copy = loadedForThisBench && typeof loadedForThisBench.outcome === "object" ? loadedForThisBench.outcome : null;
  const bench = fromList ?? copy;
  if (bench) return { status: "found", bench };
  if (!isBenchId(benchId)) return { status: "missing" };
  if (loadedForThisBench) return { status: loadedForThisBench.outcome === "failed" ? "failed" : "missing" };
  return { status: "loading" };
}
