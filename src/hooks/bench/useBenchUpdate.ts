import { replaceItem } from "../../lib/items";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { markOwnDeletion, unmarkOwnDeletion } from "../../lib/ownDeletions";
import { toast } from "../../lib/toast";
import type { BenchUpdateDraft, Item, UpdateMode } from "../../types";

interface Options {
  /** The bench was replaced by an updated one. */
  onUpdated: (newBenchId: string, thankYouMessage: string) => void;
}

/**
 * Saving an update of a bench. Updating REPLACES the bench: a new row is inserted, then the old one is deleted
 * (see replaceItem). The thank-you text depends on what the user did before: took something, or added something.
 */
export function useBenchUpdate({ onUpdated }: Options) {
  async function submitUpdate(bench: Item, mode: UpdateMode, draft: BenchUpdateDraft) {
    markOwnDeletion(bench.id); // deleting the old row is ours: no "someone took it" message
    try {
      const newBenchId = await replaceItem(bench, draft);
      onUpdated(newBenchId, mode === "took" ? MESSAGES.updateThanksAfterTook : MESSAGES.updateThanksAfterAdded);
    } catch (error) {
      unmarkOwnDeletion(bench.id);
      toast.error(friendlyError(error, MESSAGES.updateFailed));
    }
  }

  return { submitUpdate };
}
