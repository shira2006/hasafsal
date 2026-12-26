import { AddressText, CardField } from "../../../../components/common/CardField";
import { openShareDialog } from "../../../../components/dialogs/dialogs";
import BenchFormSheet, { type BenchFormCopy } from "../../../../components/form/BenchFormSheet";
import { useUpdateBench } from "../../../../hooks/api/benchMutations";
import { usePanelNavigation } from "../../../../hooks/routing/usePanelNavigation";
import { useRouteBench } from "../hooks/useRouteBench";

const COPY: BenchFormCopy = {
  title: "מה יש שם עכשיו?",
  submitLabel: "עדכון",
  busyLabel: "מעדכנים...",
};

/**
 * `#/b/<id>/update`: update a bench: same place, new description and photo. The old bench is replaced. The form starts
 * from what the bench shows now; the user edits the text and can remove or replace the photo.
 */
export default function UpdatePage() {
  const bench = useRouteBench();
  const nav = usePanelNavigation();

  // The old bench is gone once this is saved, so the bench route closes this sheet by itself: only the sharing is left
  const update = useUpdateBench({ onUpdated: openShareDialog });

  return (
    <BenchFormSheet
      key={bench.id} // a form that starts fresh for each bench
      copy={COPY}
      initial={bench}
      isSubmitting={update.isPending}
      onSubmit={(draft) => update.mutate({ bench, draft })}
      onClose={() => nav.openBench(bench.id)}
    >
      {/* The location is fixed: the new bench replaces the old one at the same place */}
      <CardField label="מיקום">
        <AddressText>{bench.address ?? "אותו מקום"}</AddressText>
      </CardField>
    </BenchFormSheet>
  );
}
