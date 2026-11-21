import { useEffect } from "react";
import { useDocumentVisibility } from "@mantine/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { subscribeBenches } from "../../api/benches";
import { addBenchToCache, removeBenchFromCache } from "./benchCache";

/**
 * Keeps the cache in step with what other people do: a bench posted or removed shows up at once.
 * Connected only while the tab is visible (this saves connections from the free-tier limit); when the tab comes back,
 * the queries refetch by themselves, so nothing missed while hidden stays missing.
 */
export function useBenchesRealtime() {
  const queryClient = useQueryClient();
  const visibility = useDocumentVisibility();

  useEffect(() => {
    if (visibility !== "visible") return;
    return subscribeBenches(
      (bench) => addBenchToCache(queryClient, bench),
      (benchId) => removeBenchFromCache(queryClient, benchId)
    );
  }, [visibility, queryClient]);
}
