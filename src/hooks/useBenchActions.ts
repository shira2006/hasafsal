import { useRef, useState } from "react";
import { removeItem, replaceItem } from "../lib/items";
import { friendlyError } from "../lib/errors";
import { useToasts } from "../components/common/Toasts";
import type { BenchDraft, Item, UpdateMode } from "../types";

/** Shown when a bench disappeared before we could act on it. */
export const BENCH_GONE_MESSAGE = "ממש מצטערים, כנראה שזה נפל לנו בין הכסאות";

export interface PendingUpdate {
  bench: Item;
  mode: UpdateMode;
}

interface Options {
  /** Close the bench sheet (the bench was removed or replaced). */
  onBenchClosed: () => void;
  /** The bench was replaced by an updated one: offer to share it. */
  onBenchReplaced: (newBenchId: string, thankYouMessage: string) => void;
}

/**
 * The three actions in the bench sheet:
 * - "לקחתי" (took): ask "is anything left on the bench?". No = remove the bench; yes = update sheet.
 * - "הוספתי לספסל" (added): open the update sheet right away; the bench stays.
 * - "זה לא כאן" (missing): remove the bench for everyone.
 * Updating REPLACES the bench: a new row is inserted, then the old one is deleted.
 */
export function useBenchActions({ onBenchClosed, onBenchReplaced }: Options) {
  const toast = useToasts();
  /** After "took": the bench we are asking about. */
  const [leftoverQuestionBench, setLeftoverQuestionBench] = useState<Item | null>(null);
  /** The bench being updated in the update sheet. */
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdate | null>(null);

  // Benches this user deleted, so the Realtime delete event for them does not show "someone took it"
  const ownDeletedIdsRef = useRef(new Set<string>());

  /** Call from the Realtime delete handler. True if this user deleted the bench (and forgets it). */
  function consumeOwnDeletion(benchId: string): boolean {
    return ownDeletedIdsRef.current.delete(benchId);
  }

  async function removeBench(bench: Item, successMessage: string, kind: "success" | "info") {
    ownDeletedIdsRef.current.add(bench.id);
    try {
      const wasRemoved = await removeItem(bench);
      onBenchClosed();
      if (wasRemoved) toast[kind](successMessage);
      else toast.info(BENCH_GONE_MESSAGE); // someone else removed it first
    } catch (error) {
      ownDeletedIdsRef.current.delete(bench.id);
      toast.error(friendlyError(error, "לא הצלחנו להסיר את הפריט. נסו שוב"));
    }
  }

  const tookFromBench = (bench: Item) => setLeftoverQuestionBench(bench);
  const addedToBench = (bench: Item) => setPendingUpdate({ bench, mode: "added" });
  const reportMissing = (bench: Item) => removeBench(bench, "ממש מצטערים שלא מצאתם. הסרנו אותו מהמפה", "info");

  /** Answer to "is anything left on the bench?" */
  function answerLeftoverQuestion(somethingIsLeft: boolean) {
    const bench = leftoverQuestionBench;
    if (!bench) return;
    setLeftoverQuestionBench(null);
    if (somethingIsLeft) setPendingUpdate({ bench, mode: "took" });
    else removeBench(bench, "תתחדש/י!", "success");
  }

  async function submitUpdate(draft: BenchDraft & { keepExistingPhoto: boolean }) {
    if (!pendingUpdate) return;
    const { bench, mode } = pendingUpdate;
    ownDeletedIdsRef.current.add(bench.id); // deleting the old row is ours: no extra toast
    try {
      const newBenchId = await replaceItem(bench, draft);
      setPendingUpdate(null);
      onBenchClosed();
      onBenchReplaced(newBenchId, mode === "took" ? "תתחדש/י! תודה שהשארת משהו לאחרים" : "תודה! הספסל עודכן");
    } catch (error) {
      ownDeletedIdsRef.current.delete(bench.id);
      toast.error(friendlyError(error, "לא הצלחנו לעדכן את הספסל. נסו שוב"));
    }
  }

  /** Close the leftover question and the update sheet (another panel is opening). */
  function reset() {
    setLeftoverQuestionBench(null);
    setPendingUpdate(null);
  }

  return {
    leftoverQuestionBench,
    pendingUpdate,
    tookFromBench,
    addedToBench,
    reportMissing,
    answerLeftoverQuestion,
    cancelLeftoverQuestion: () => setLeftoverQuestionBench(null),
    submitUpdate,
    cancelUpdate: () => setPendingUpdate(null),
    consumeOwnDeletion,
    reset,
  };
}
