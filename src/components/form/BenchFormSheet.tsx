import type { ReactNode } from "react";
import { CloseButton, Textarea } from "@mantine/core";
import type { BenchForm } from "../../hooks/form/useBenchForm";
import type { BenchUpdateDraft } from "../../types";
import PhotoField from "../common/PhotoField";
import { Sheet, SheetHeader, type SheetVariant } from "../common/Sheet";
import SubmitButton from "../common/SubmitButton";

interface Props {
  title: string;
  submitLabel: string;
  /** Shown while saving, e.g. "מעלים..." */
  busyLabel: string;
  descriptionPlaceholder: string;
  /** The form state, from useBenchForm() in the sheet that uses this component */
  form: BenchForm;
  onSubmit: (values: BenchUpdateDraft) => Promise<void>;
  onClose: () => void;
  variant?: SheetVariant;
  isHiddenOnMobile?: boolean;
  /** The part that differs between sheets: the location (a field to choose it, or a fixed address) */
  children: ReactNode;
}

/**
 * The sheet shared by "add a bench" and "update a bench": a title with a submit and a close button,
 * the photo field, the description, and the location part passed as children.
 */
export default function BenchFormSheet({
  title,
  submitLabel,
  busyLabel,
  descriptionPlaceholder,
  form,
  onSubmit,
  onClose,
  variant,
  isHiddenOnMobile,
  children,
}: Props) {
  const { photoDraft } = form;

  return (
    <Sheet variant={variant} isHiddenOnMobile={isHiddenOnMobile}>
      <SheetHeader
        title={title}
        actions={
          <>
            <SubmitButton
              size="sm"
              color="sage"
              label={submitLabel}
              busyLabel={busyLabel}
              isSubmitting={form.isSubmitting}
              disabled={!form.canSubmit}
              onClick={() => form.submit(onSubmit)}
            />
            <CloseButton onClick={onClose} aria-label="סגירה" />
          </>
        }
      />

      <PhotoField photoUrl={photoDraft.shownPhotoUrl} onFileChosen={photoDraft.choosePhotoFile} onRemove={photoDraft.removePhoto} />

      <Textarea
        label="תיאור"
        minRows={2}
        maxLength={500}
        placeholder={descriptionPlaceholder}
        value={form.description}
        onChange={(event) => form.setDescription(event.currentTarget.value)}
      />

      {children}
    </Sheet>
  );
}
