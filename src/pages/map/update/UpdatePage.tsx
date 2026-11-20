import { useParams, useSearchParams } from "react-router";
import BenchUnavailable from "../../../components/bench/BenchUnavailable";
import { AddressText, CardField } from "../../../components/common/CardField";
import { openShareDialog } from "../../../components/dialogs/dialogs";
import BenchFormSheet from "../../../components/form/BenchFormSheet";
import { useBench } from "../../../hooks/api/useBench";
import { useBenchForm } from "../../../hooks/form/useBenchForm";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { UPDATE_MODE_PARAM, parseUpdateMode } from "../../../lib/routes";
import type { BenchUpdateDraft, Item, UpdateMode } from "../../../types";
import { useBenchUpdate } from "./hooks/useBenchUpdate";

/** `#/b/<id>/update?mode=took|added`: update a bench (same place, new description and photo). */
export default function UpdatePage() {
  const { benchId } = useParams();
  const [searchParams] = useSearchParams();
  const mode = parseUpdateMode(searchParams.get(UPDATE_MODE_PARAM));
  const nav = usePanelNavigation();

  const state = useBench(benchId);
  const bench = state.status === "found" ? state.bench : null;

  const { submitUpdate } = useBenchUpdate({
    // The old bench is gone now, so this sheet leaves by itself (see BenchUnavailable): only the sharing is left to do
    onUpdated: (newBench, message) => openShareDialog(newBench, message),
  });

  if (state.status === "missing" || state.status === "failed") return <BenchUnavailable benchId={benchId} reason={state.status} />;
  if (!bench) return null; // still loading

  return (
    <UpdateForm
      key={bench.id}
      bench={bench}
      mode={mode}
      onSubmit={(draft) => submitUpdate(bench, mode, draft)}
      onClose={() => nav.openBench(bench.id)}
    />
  );
}

interface UpdateFormProps {
  bench: Item;
  /** took: something was taken and something is left. added: something was added and the bench stays. */
  mode: UpdateMode;
  onSubmit: (update: BenchUpdateDraft) => Promise<void>;
  onClose: () => void;
}

/**
 * The update sheet: same place, new description (and photo, if wanted). The old bench is replaced.
 * After "took" we start without the old photo (it is no longer right). After "added" the old photo stays until replaced.
 * (A component of its own because its form hook can only run once the bench is loaded.)
 */
function UpdateForm({ bench, mode, onSubmit, onClose }: UpdateFormProps) {
  const form = useBenchForm({
    initialDescription: bench.description ?? "",
    existingPhotoUrl: mode === "added" ? bench.photo_url : null,
  });

  return (
    <BenchFormSheet
      variant="tall"
      title={mode === "took" ? "מה נשאר על הספסל?" : "מה הוספת לספסל?"}
      submitLabel="עדכון"
      busyLabel="מעדכנים..."
      descriptionPlaceholder="תארו מה יש עכשיו על הספסל"
      form={form}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      {/* The location is fixed: the new bench replaces the old one at the same place */}
      <CardField label="מיקום">
        <AddressText>{bench.address ?? "אותו מקום של הספסל"}</AddressText>
      </CardField>
    </BenchFormSheet>
  );
}
