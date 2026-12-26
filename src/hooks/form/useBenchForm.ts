import { useState } from "react";
import type { BenchUpdateDraft } from "../../types";
import { usePhotoDraft } from "./usePhotoDraft";

interface Options {
  /** Description to start with (the update sheet starts from the bench's current one) */
  initialDescription?: string;
  /** Photo to start with and keep until replaced or removed (the update sheet after "הוספתי") */
  existingPhotoUrl?: string | null;
}

/**
 * The form shared by the add and update sheets: a photo and a description. A photo OR a description is required.
 * Submitting is not here: the sheet that uses it hands `draft` to a mutation, which knows when it is saving.
 */
export function useBenchForm({ initialDescription = "", existingPhotoUrl = null }: Options = {}) {
  const photoDraft = usePhotoDraft(existingPhotoUrl);
  const [description, setDescription] = useState(initialDescription);

  const draft: BenchUpdateDraft = {
    photo: photoDraft.newPhoto,
    keepExistingPhoto: photoDraft.keepExistingPhoto,
    description: description.trim(),
  };
  const hasContent = photoDraft.hasPhoto || draft.description.length > 0;

  return { photoDraft, description, setDescription, draft, hasContent };
}

export type BenchForm = ReturnType<typeof useBenchForm>;
