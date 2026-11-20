import { useEffect } from "react";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { isBenchId } from "../../lib/routes";
import { toast } from "../../lib/toast";
import { useBenchQuery } from "../../queries/benchQueries";
import type { Item } from "../../types";
import { useIsExpired } from "./useBenchExpiry";

/** `missing`: the bench is gone (or the URL is not a bench id). `failed`: we could not load it (a toast says why). */
export type BenchState = { status: "loading" } | { status: "found"; bench: Item } | { status: "missing" } | { status: "failed" };

/**
 * The bench a URL points at (`/b/<id>`), as a status the screen can switch on.
 * It comes from the cache when the map already loaded it, so tapping a heart opens at once; otherwise (a shared link)
 * it is loaded by id. When the bench is deleted while its panel is open, the cache entry becomes `null` and the status
 * turns `missing`: the panel is DERIVED from the data, so it notices by itself.
 */
export function useBench(benchId: string | undefined): BenchState {
  const query = useBenchQuery(benchId);

  useEffect(() => {
    if (query.isError) toast.error(friendlyError(query.error, MESSAGES.openSharedBenchFailed));
  }, [query.isError, query.error]);

  const isExpired = useIsExpired(query.data ?? null);

  if (!isBenchId(benchId)) return { status: "missing" };
  if (isExpired) return { status: "missing" };
  if (query.data) return { status: "found", bench: query.data };
  if (query.data === null) return { status: "missing" };
  if (query.isError) return { status: "failed" };
  return { status: "loading" };
}
