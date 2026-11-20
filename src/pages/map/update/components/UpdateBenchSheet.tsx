import type { BenchUpdateDraft, Item, UpdateMode } from "../../../../types";
import { useBenchForm } from "../../../../hooks/form/useBenchForm";
import { AddressText, CardField } from "../../../../components/common/CardField";
import BenchFormSheet from "../../../../components/form/BenchFormSheet";

interface Props {
  bench: Item;
  /** took: something was taken and something is left. added: something was added and the bench stays. */
  mode: UpdateMode;
  onSubmit: (update: BenchUpdateDraft) => Promise<void>;
  onClose: () => void;
}

/**
 * Update an existing bench: same place, new description (and photo, if wanted). The old bench is replaced.
 * After "took" we start without the old photo (it is no longer right). After "added" the old photo stays until replaced.
 */
export default function UpdateBenchSheet({ bench, mode, onSubmit, onClose }: Props) {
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
