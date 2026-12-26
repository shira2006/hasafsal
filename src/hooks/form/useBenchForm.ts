import { useState } from "react";
import { MAX_CATEGORIES, suggestCategories } from "../../lib/categories";
import { fieldLimits, formText, joinDescription } from "../../lib/noticeText";
import type { BenchUpdateDraft, Category } from "../../types";
import { usePhotoDraft } from "./usePhotoDraft";

interface Options {
  /** Description to start with (the update sheet starts from the bench's current one) */
  initialDescription?: string;
  /** Photo to start with and keep until replaced or removed (the update sheet after "הוספתי") */
  existingPhotoUrl?: string | null;
  /** Categories to start with */
  initialCategories?: Category[];
}

/**
 * The form shared by the add and update sheets: a photo, a headline with details (saved as one
 * description, see lib/noticeText.ts) and categories. A photo OR some text is required.
 * The categories are guessed from the text until the user changes them.
 * Submitting is not here: the sheet that uses it hands `draft` to a mutation, which knows when it is saving.
 */
export function useBenchForm({ initialDescription = "", existingPhotoUrl = null, initialCategories = [] }: Options = {}) {
  const photoDraft = usePhotoDraft(existingPhotoUrl);
  const [text, setText] = useState(() => formText(initialDescription));
  /** null = the user did not touch them: they follow the text */
  const [chosenCategories, setChosenCategories] = useState<Category[] | null>(initialCategories.length > 0 ? initialCategories : null);

  const description = joinDescription(text);
  const categories = chosenCategories ?? suggestCategories(description);
  const toggleCategory = (category: Category) =>
    setChosenCategories(categories.includes(category) ? categories.filter((other) => other !== category) : [...categories, category]);

  const draft: BenchUpdateDraft = {
    photo: photoDraft.newPhoto,
    keepExistingPhoto: photoDraft.keepExistingPhoto,
    description,
    categories,
  };
  const hasContent = photoDraft.hasPhoto || description.length > 0;

  return {
    photoDraft,
    title: text.title,
    setTitle: (title: string) => setText((current) => ({ ...current, title })),
    details: text.details,
    setDetails: (details: string) => setText((current) => ({ ...current, details })),
    limits: fieldLimits(text),
    categories,
    toggleCategory,
    canAddCategory: categories.length < MAX_CATEGORIES,
    draft,
    hasContent,
  };
}

export type BenchForm = ReturnType<typeof useBenchForm>;
