import { useCallback, useEffect, useState } from "react";
import { MESSAGES } from "../lib/messages";
import { useWindowEvent } from "@mantine/hooks";
import { fetchItemById } from "../lib/items";
import { benchIdFromHash } from "../lib/share";
import { friendlyError } from "../lib/errors";
import { useToasts } from "./useToasts";
import type { Item } from "../types";
import { useLatestRef } from "./useLatestRef";

/**
 * Opens a shared bench link (#/b/<id>): loads the bench and hands it to `onBenchFound`.
 * Works on first load and when the hash changes while the app is open.
 * Returns whether the app was opened from such a link (then the map should not jump to the user's position).
 */
export function useSharedBenchLink(onBenchFound: (bench: Item) => void) {
  const toast = useToasts();
  const [openedFromLink] = useState(() => benchIdFromHash() !== null);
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
  }, [toast, onBenchFoundRef]);

  useEffect(() => {
    openBenchFromHash();
  }, [openBenchFromHash]);
  useWindowEvent("hashchange", openBenchFromHash);

  return { openedFromLink };
}
