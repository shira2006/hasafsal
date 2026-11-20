import { useQueryClient } from "@tanstack/react-query";
import { friendlyError } from "../../../../lib/errors";
import { removeItem } from "../../../../lib/items";
import { MESSAGES } from "../../../../lib/messages";
import { markOwnDeletion, unmarkOwnDeletion } from "../../../../lib/ownDeletions";
import { toast } from "../../../../lib/toast";
import { removeBenchFromCache } from "../../../../hooks/api/benchCache";
import type { Item, UpdateMode } from "../../../../types";

interface Options {
  /** Open the update sheet for this bench. */
  onStartUpdate: (bench: Item, mode: UpdateMode) => void;
  /** Ask "is anything left on the bench?" and call `onAnswer` with the answer (the page supplies the dialog). */
  askWhatIsLeft: (onAnswer: (somethingIsLeft: boolean) => void) => void;
}

/**
 * The three actions in the bench sheet:
 * - "לקחתי" (took): ask "is anything left on the bench?". No = remove the bench; yes = update sheet.
 * - "הוספתי לספסל" (added): open the update sheet right away; the bench stays.
 * - "זה לא כאן" (missing): remove the bench for everyone.
 * Removing a bench takes it out of the cache; the open panel notices the bench is gone and leaves by itself.
 * (Saving an update is useBenchUpdate.)
 */
export function useBenchActions({ onStartUpdate, askWhatIsLeft }: Options) {
  const queryClient = useQueryClient();

  async function removeBench(bench: Item, successMessage: string, kind: "success" | "info") {
    markOwnDeletion(bench.id);
    try {
      const wasRemoved = await removeItem(bench);
      removeBenchFromCache(queryClient, bench.id);
      if (wasRemoved) toast[kind](successMessage);
      else toast.info(MESSAGES.benchGone); // someone else removed it first
    } catch (error) {
      unmarkOwnDeletion(bench.id);
      toast.error(friendlyError(error, MESSAGES.removeBenchFailed));
    }
  }

  const tookFromBench = (bench: Item) =>
    askWhatIsLeft((somethingIsLeft) => {
      if (somethingIsLeft) onStartUpdate(bench, "took");
      else removeBench(bench, MESSAGES.benchTaken, "success");
    });
  const addedToBench = (bench: Item) => onStartUpdate(bench, "added");
  const reportMissing = (bench: Item) => removeBench(bench, MESSAGES.benchMissingRemoved, "info");

  return { tookFromBench, addedToBench, reportMissing };
}
