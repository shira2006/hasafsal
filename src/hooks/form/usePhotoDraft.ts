import { useEffect, useState } from "react";
import { shrinkImage } from "../../lib/image";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";

/** What the sheet does about the photo: nothing, keep the bench's existing one, or use a newly chosen one. */
type PhotoChoice = { kind: "none" } | { kind: "existing" } | { kind: "new"; blob: Blob; previewUrl: string };

/**
 * The photo in the add / update sheet. One value says what happens to the photo; everything else is derived from it.
 * - A newly chosen photo is shrunk and previewed.
 * - When updating a bench, its existing photo can be kept until replaced or removed.
 */
export function usePhotoDraft(existingPhotoUrl: string | null = null) {
  const [choice, setChoice] = useState<PhotoChoice>(existingPhotoUrl !== null ? { kind: "existing" } : { kind: "none" });

  // Free the preview's memory when it is replaced or the sheet closes
  const previewUrl = choice.kind === "new" ? choice.previewUrl : null;
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function choosePhotoFile(file: File | null) {
    if (!file) return;
    try {
      const blob = await shrinkImage(file);
      setChoice({ kind: "new", blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.photoLoadFailed));
    }
  }

  const removePhoto = () => setChoice({ kind: "none" });

  /** The photo to show in the sheet: the new one, or the kept existing one. */
  const shownPhotoUrl = choice.kind === "new" ? choice.previewUrl : choice.kind === "existing" ? existingPhotoUrl : null;

  return {
    newPhoto: choice.kind === "new" ? choice.blob : null,
    keepExistingPhoto: choice.kind === "existing",
    shownPhotoUrl,
    hasPhoto: shownPhotoUrl !== null,
    choosePhotoFile,
    removePhoto,
  };
}
