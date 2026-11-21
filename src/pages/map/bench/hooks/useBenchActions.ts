import { openLeftoverDialog } from "../../../../components/dialogs/dialogs";
import { useRemoveBench } from "../../../../hooks/api/benchMutations";
import { usePanelNavigation } from "../../../../hooks/routing/usePanelNavigation";
import { MESSAGES } from "../../../../lib/messages";
import type { Bench } from "../../../../types";

/**
 * The three actions in the bench sheet:
 * - "לקחתי" (took): ask "is anything left on the bench?". No = remove the bench; yes = update sheet.
 * - "הוספתי לספסל" (added): open the update sheet right away; the bench stays.
 * - "זה לא כאן" (missing): remove the bench for everyone.
 * Removing a bench takes it out of the cache; the bench route notices and closes the panel by itself.
 * (Saving an update is useUpdateBench.)
 */
export function useBenchActions() {
  const nav = usePanelNavigation();
  const remove = useRemoveBench();

  const tookFromBench = (bench: Bench) =>
    openLeftoverDialog((somethingIsLeft) => {
      if (somethingIsLeft) nav.openUpdate(bench.id);
      else remove.mutate({ bench, kind: "took", successMessage: MESSAGES.benchTaken, tone: "success" });
    });
  const addedToBench = (bench: Bench) => nav.openUpdate(bench.id);
  const reportMissing = (bench: Bench) => remove.mutate({ bench, kind: "missing", successMessage: MESSAGES.benchMissingRemoved, tone: "info" });

  return { tookFromBench, addedToBench, reportMissing };
}
