import type { ReactNode } from "react";
import { CloseButton, Textarea } from "@mantine/core";
import { useBenchForm } from "../../hooks/form/useBenchForm";
import type { Bench, BenchUpdateDraft } from "../../types";
import PhotoField from "../common/PhotoField";
import { Sheet, SheetHeader, type SheetVariant } from "../common/Sheet";
import SubmitButton from "../common/SubmitButton";

/** The texts that differ between the sheets that use the form (adding a bench, updating one). */
export interface BenchFormCopy {
  title: string;
  submitLabel: string;
  /** Shown while saving, e.g. "מעלים..." */
  busyLabel: string;
  descriptionPlaceholder: string;
}

interface Props {
  copy: BenchFormCopy;
  /** The bench being updated: the form starts from its description and photo. Without it the form starts empty. */
  initial?: Pick<Bench, "description" | "photo_url">;
  /** The save is running (a mutation's `isPending`) */
  isSubmitting: boolean;
  onSubmit: (values: BenchUpdateDraft) => void;
  onClose: () => void;
  variant?: SheetVariant;
  isHiddenOnMobile?: boolean;
  /** The part that differs between sheets: the location (a field to choose it, or a fixed address) */
  children: ReactNode;
}

/**
 * The ONE form of "add a bench" and "update a bench": a title with a submit and a close button, the photo field, the
 * description, and the location part passed as children. What differs is passed in: the texts (`copy`), the starting
 * values (`initial`) and the location. The form's own state (photo, description) lives here, so give the sheet a `key`
 * when it must start fresh for another bench.
 */
export default function BenchFormSheet({ copy, initial, isSubmitting, onSubmit, onClose, variant, isHiddenOnMobile, children }: Props) {
  const form = useBenchForm({ initialDescription: initial?.description ?? "", existingPhotoUrl: initial?.photo_url ?? null });
  const { photoDraft } = form;

  return (
    <Sheet variant={variant} isHiddenOnMobile={isHiddenOnMobile}>
      <SheetHeader
        title={copy.title}
        actions={
          <>
            <SubmitButton
              size="sm"
              color="sage"
              label={copy.submitLabel}
              busyLabel={copy.busyLabel}
              isSubmitting={isSubmitting}
              disabled={!form.hasContent}
              onClick={() => onSubmit(form.draft)}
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
        placeholder={copy.descriptionPlaceholder}
        value={form.description}
        onChange={(event) => form.setDescription(event.currentTarget.value)}
      />

      {children}
    </Sheet>
  );
}
