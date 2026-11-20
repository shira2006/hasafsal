import { useRef, useState } from "react";
import { removeItem, replaceItem } from "../lib/items";
import { friendlyError } from "../lib/errors";
import { MESSAGES } from "../lib/messages";
import type { BenchUpdateDraft, Item, UpdateMode } from "../types";
import { useToasts } from "./useToasts";

interface Options {
  /** Open the update sheet for this bench. */
  onStartUpdate: (bench: Item, mode: UpdateMode) => void;
  /** The bench was removed or replaced: close its panel. */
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
export function useBenchActions({ onStartUpdate, onBenchClosed, onBenchReplaced }: Options) {
  const toast = useToasts();
  /** After "took": the bench we are asking about (the question is a dialog over the bench sheet). */
  const [leftoverQuestionBench, setLeftoverQuestionBench] = useState<Item | null>(null);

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
      else toast.info(MESSAGES.benchGone); // someone else removed it first
    } catch (error) {
      ownDeletedIdsRef.current.delete(bench.id);
      toast.error(friendlyError(error, MESSAGES.removeBenchFailed));
    }
  }

  const tookFromBench = (bench: Item) => setLeftoverQuestionBench(bench);
  const addedToBench = (bench: Item) => onStartUpdate(bench, "added");
  const reportMissing = (bench: Item) => removeBench(bench, MESSAGES.benchMissingRemoved, "info");

  /** Answer to "is anything left on the bench?" */
  function answerLeftoverQuestion(somethingIsLeft: boolean) {
    const bench = leftoverQuestionBench;
    if (!bench) return;
    setLeftoverQuestionBench(null);
    if (somethingIsLeft) onStartUpdate(bench, "took");
    else removeBench(bench, MESSAGES.benchTaken, "success");
  }

  /** Replace `bench` with the updated version. */
  async function submitUpdate(bench: Item, mode: UpdateMode, draft: BenchUpdateDraft) {
    ownDeletedIdsRef.current.add(bench.id); // deleting the old row is ours: no extra toast
    try {
      const newBenchId = await replaceItem(bench, draft);
      onBenchClosed();
      onBenchReplaced(newBenchId, mode === "took" ? MESSAGES.updateThanksAfterTook : MESSAGES.updateThanksAfterAdded);
    } catch (error) {
      ownDeletedIdsRef.current.delete(bench.id);
      toast.error(friendlyError(error, MESSAGES.updateFailed));
    }
  }

  return {
    leftoverQuestionBench,
    tookFromBench,
    addedToBench,
    reportMissing,
    answerLeftoverQuestion,
    cancelLeftoverQuestion: () => setLeftoverQuestionBench(null),
    submitUpdate,
    consumeOwnDeletion,
  };
}
