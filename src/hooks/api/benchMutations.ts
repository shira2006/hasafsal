import { useMutation, useQueryClient } from "@tanstack/react-query";
import { friendlyError } from "../../lib/errors";
import { type ReportResult, createBench, goToBench, replaceBench, reportMissing, takeBench } from "../../api/benches";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import type { Bench, BenchUpdateDraft } from "../../types";
import {
  addBenchToCache,
  markOwnRemoval,
  removeBenchFromCache,
  removeBenchOptimistically,
  restoreBench,
  setOnWayCount,
  unmarkOwnRemoval,
} from "./benchCache";

/**
 * Everything that WRITES benches. Each is a TanStack mutation: `isPending` drives the buttons, the error toast is
 * written once here, and the cache is updated in the callbacks, so no screen repeats try / catch / toast / cache.
 */

type NewBench = Parameters<typeof createBench>[0];

/** Post a new bench. `onPublished` runs once it is saved (close the sheet, ask to share...). */
export function usePublishBench({ onPublished }: { onPublished: (bench: Bench) => void }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bench: NewBench) => createBench(bench),
    onSuccess: (bench) => {
      addBenchToCache(queryClient, bench); // it shows on the board and the map at once
      onPublished(bench);
    },
    onError: (error) => toast.error(friendlyError(error, MESSAGES.publishFailed)),
  });
}

interface UpdateVariables {
  bench: Bench;
  draft: BenchUpdateDraft;
}

/**
 * Save an update of a bench. Updating REPLACES the bench (a new row, then the old one is deleted: see replaceBench).
 * `onUpdated` gets the new bench and the thank-you text.
 */
export function useUpdateBench({ onUpdated }: { onUpdated: (newBench: Bench, thankYouMessage: string) => void }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bench, draft }: UpdateVariables) => replaceBench(bench, draft),
    // Deleting the old row is ours: its panel leaves quietly, without a "someone took it" message
    onMutate: ({ bench }) => markOwnRemoval(queryClient, bench.id),
    onSuccess: (newBench, { bench }) => {
      addBenchToCache(queryClient, newBench);
      removeBenchFromCache(queryClient, bench.id);
      onUpdated(newBench, MESSAGES.updateThanks);
    },
    onError: (error, { bench }) => {
      unmarkOwnRemoval(queryClient, bench.id);
      toast.error(friendlyError(error, MESSAGES.updateFailed));
    },
  });
}

/** "I'm on my way": tells others how many people are coming. It does not keep the bench for anyone. */
export function useGoToBench() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bench: Bench) => goToBench(bench),
    onSuccess: (count, bench) => setOnWayCount(queryClient, bench.id, count),
    onError: (error) => toast.error(friendlyError(error, MESSAGES.onWayFailed)),
  });
}

interface RemoveVariables {
  bench: Bench;
  /** "took": the user took it. "missing": the user went there and it is not there. */
  kind: "took" | "missing";
  /** What to tell the user once the bench is really removed */
  successMessage: string;
  tone: "success" | "info";
}

/**
 * Remove a bench ("took it, nothing left", "not here"). Optimistic: it leaves the screen at once, and comes back if the
 * server refuses. What the server decides:
 *  - took it: the bench is removed for everyone (or someone else removed it first, and the user is told so)
 *  - not here: a REPORT. The bench is removed when its poster says so, or a second person does. After one report
 *    from someone else it stays for everyone, so it comes back on this screen too, with a thank-you.
 */
export function useRemoveBench() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bench, kind }: RemoveVariables): Promise<ReportResult> => {
      if (kind === "took") return (await takeBench(bench)) ? "removed" : "gone";
      return reportMissing(bench);
    },
    onMutate: ({ bench }) => removeBenchOptimistically(queryClient, bench.id),
    onSuccess: (result, { successMessage, tone }, snapshot) => {
      if (result === "removed") {
        toast[tone](successMessage);
      } else if (result === "gone") {
        toast.info(MESSAGES.benchGone); // someone else removed it first
      } else {
        if (snapshot) restoreBench(queryClient, snapshot);
        toast.info(MESSAGES.reportRecorded);
      }
    },
    onError: (error, _variables, snapshot) => {
      if (snapshot) restoreBench(queryClient, snapshot);
      toast.error(friendlyError(error, MESSAGES.removeBenchFailed));
    },
  });
}
