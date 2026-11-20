import { useQueryClient } from "@tanstack/react-query";
import { friendlyError } from "../../../../lib/errors";
import { replaceItem } from "../../../../lib/items";
import { MESSAGES } from "../../../../lib/messages";
import { markOwnDeletion, unmarkOwnDeletion } from "../../../../lib/ownDeletions";
import { toast } from "../../../../lib/toast";
import { addBenchToCache, removeBenchFromCache } from "../../../../hooks/api/benchCache";
import type { BenchUpdateDraft, Item, UpdateMode } from "../../../../types";

interface Options {
  /** The bench was replaced by an updated one. (The old bench is gone, so the update sheet leaves by itself.) */
  onUpdated: (newBench: Item, thankYouMessage: string) => void;
}

/**
 * Saving an update of a bench. Updating REPLACES the bench: a new row is inserted, then the old one is deleted
 * (see replaceItem). The thank-you text depends on what the user did before: took something, or added something.
 */
export function useBenchUpdate({ onUpdated }: Options) {
  const queryClient = useQueryClient();

  async function submitUpdate(bench: Item, mode: UpdateMode, draft: BenchUpdateDraft) {
    markOwnDeletion(bench.id); // deleting the old row is ours: no "someone took it" message
    let newBench: Item;
    try {
      newBench = await replaceItem(bench, draft);
    } catch (error) {
      unmarkOwnDeletion(bench.id);
      toast.error(friendlyError(error, MESSAGES.updateFailed));
      return;
    }
    // Saved. (Outside the try: a problem below must not be reported as "update failed".)
    addBenchToCache(queryClient, newBench);
    removeBenchFromCache(queryClient, bench.id);
    onUpdated(newBench, mode === "took" ? MESSAGES.updateThanksAfterTook : MESSAGES.updateThanksAfterAdded);
  }

  return { submitUpdate };
}
