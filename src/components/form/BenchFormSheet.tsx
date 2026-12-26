import type { ReactNode } from "react";
import { Input, Textarea, TextInput, Title } from "@mantine/core";
import { useBenchForm } from "../../hooks/form/useBenchForm";
import type { Bench, BenchUpdateDraft } from "../../types";
import PhotoField from "../common/PhotoField";
import { Sheet } from "../common/Sheet";
import SubmitButton from "../common/SubmitButton";
import PaperSheet from "../notice/PaperSheet";
import classes from "./BenchFormSheet.module.css";
import CategoryChips from "./CategoryChips";

/** The texts that differ between the sheets that use the form (adding a bench, updating one). */
export interface BenchFormCopy {
  title: string;
  submitLabel: string;
  /** Shown while saving, e.g. "מעלים..." */
  busyLabel: string;
}

interface Props {
  copy: BenchFormCopy;
  /** The bench being updated: the form starts from what it says now. Without it the form starts empty. */
  initial?: Pick<Bench, "description" | "photo_url" | "categories">;
  /** The save is running (a mutation's `isPending`) */
  isSubmitting: boolean;
  onSubmit: (values: BenchUpdateDraft) => void;
  onClose: () => void;
  isHiddenOnMobile?: boolean;
  /** The part that differs between sheets: the location (a field to choose it, or a fixed address) */
  children: ReactNode;
}

/**
 * The ONE form of "add a bench" and "update a bench": writing a notice. What differs is passed in: the texts (`copy`),
 * the starting values (`initial`) and the location (children). The form's own state lives here, so give the sheet a
 * `key` when it must start fresh for another bench.
 */
export default function BenchFormSheet({ copy, initial, isSubmitting, onSubmit, onClose, isHiddenOnMobile, children }: Props) {
  const form = useBenchForm({
    initialDescription: initial?.description ?? "",
    existingPhotoUrl: initial?.photo_url ?? null,
    initialCategories: initial?.categories,
  });
  const { photoDraft } = form;

  return (
    <Sheet label={copy.title} onClose={onClose} keepsOpenOnOutsideTap isHiddenOnMobile={isHiddenOnMobile}>
      <PaperSheet seed="form" category="plants" className={classes.form}>
        <Title order={1} className={classes.title}>
          {copy.title}
        </Title>

        <PhotoField photoUrl={photoDraft.shownPhotoUrl} onFileChosen={photoDraft.choosePhotoFile} onRemove={photoDraft.removePhoto} />

        <TextInput
          label="כותרת"
          placeholder="ספה, ארגז ספרים, עציץ..."
          maxLength={form.limits.title}
          value={form.title}
          onChange={(event) => form.setTitle(event.currentTarget.value)}
        />
        <Textarea
          label="עוד פרטים"
          placeholder="באיזה מצב, ואיפה בדיוק למצוא"
          maxLength={form.limits.details}
          value={form.details}
          onChange={(event) => form.setDetails(event.currentTarget.value)}
        />
        <Input.Wrapper label="סוג" labelElement="div">
          <CategoryChips selected={form.categories} onToggle={form.toggleCategory} isFull={!form.canAddCategory} />
        </Input.Wrapper>

        {children}

        <div className={classes.submit}>
          <SubmitButton
            size="lg"
            label={copy.submitLabel}
            busyLabel={copy.busyLabel}
            isSubmitting={isSubmitting}
            disabled={!form.hasContent}
            onClick={() => onSubmit(form.draft)}
          />
        </div>
      </PaperSheet>
    </Sheet>
  );
}
