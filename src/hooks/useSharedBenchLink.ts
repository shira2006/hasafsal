import { useCallback, useEffect } from "react";
import { useWindowEvent } from "@mantine/hooks";
import { fetchItemById } from "../lib/items";
import { benchIdFromHash } from "../lib/share";
import { friendlyError } from "../lib/errors";
import { MESSAGES } from "../lib/messages";
import { toast } from "../lib/toast";
import type { Item } from "../types";
import { useLatestRef } from "./useLatestRef";

/**
 * Opens a shared bench link (#/b/<id>): loads the bench and hands it to `onBenchFound`.
 * Works on first load and when the hash changes while the app is open.
 */
export function useSharedBenchLink(onBenchFound: (bench: Item) => void) {
  const onBenchFoundRef = useLatestRef(onBenchFound);

  const openBenchFromHash = useCallback(async () => {
    const benchId = benchIdFromHash();
    if (!benchId) return;
    history.replaceState(null, "", "#/"); // so a refresh does not open it again
    try {
      const bench = await fetchItemById(benchId);
      if (!bench) {
        toast.info(MESSAGES.sharedBenchGone);
        return;
      }
      onBenchFoundRef.current(bench);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.openSharedBenchFailed));
    }
  }, [onBenchFoundRef]);

  useEffect(() => {
    openBenchFromHash();
  }, [openBenchFromHash]);
  useWindowEvent("hashchange", openBenchFromHash);
}
