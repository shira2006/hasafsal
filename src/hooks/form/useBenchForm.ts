import { useState } from "react";
import type { BenchUpdateDraft } from "../../types";
import { useAsyncAction } from "../common/useAsyncAction";
import { usePhotoDraft } from "./usePhotoDraft";

interface Options {
  /** Description to start with (the update sheet starts from the bench's current one) */
  initialDescription?: string;
  /** Photo to start with and keep until replaced or removed (the update sheet after "הוספתי") */
  existingPhotoUrl?: string | null;
}

/**
 * The form shared by the add and update sheets: a photo, a description, and a submit that tracks "is saving".
 * A photo OR a description is required.
 */
export function useBenchForm({ initialDescription = "", existingPhotoUrl = null }: Options = {}) {
  const photoDraft = usePhotoDraft(existingPhotoUrl);
  const [description, setDescription] = useState(initialDescription);

  /** Collect the entered values and hand them to `onSubmit`. */
  const { run: submit, isRunning: isSubmitting } = useAsyncAction((onSubmit: (values: BenchUpdateDraft) => Promise<void>) =>
    onSubmit({
      photo: photoDraft.newPhoto,
      keepExistingPhoto: photoDraft.keepExistingPhoto,
      description: description.trim(),
    })
  );

  const hasContent = photoDraft.hasPhoto || description.trim().length > 0;

  return { photoDraft, description, setDescription, canSubmit: hasContent && !isSubmitting, isSubmitting, submit };
}

export type BenchForm = ReturnType<typeof useBenchForm>;
