import { useEffect, useState } from "react";
import { shrinkImage } from "../lib/image";
import { friendlyError } from "../lib/errors";
import { MESSAGES } from "../lib/messages";
import { useToasts } from "./useToasts";

/**
 * The photo in the add / update sheet.
 * - A newly chosen photo is shrunk and previewed.
 * - When updating a bench, its existing photo can be kept (`keepExistingPhoto`) until replaced or removed.
 */
export function usePhotoDraft(existingPhotoUrl: string | null = null) {
  const toast = useToasts();
  const [newPhoto, setNewPhoto] = useState<Blob | null>(null);
  const [newPhotoPreviewUrl, setNewPhotoPreviewUrl] = useState<string | null>(null);
  const [keepExistingPhoto, setKeepExistingPhoto] = useState(existingPhotoUrl !== null);

  // Free the preview's memory when it is replaced or the sheet closes
  useEffect(() => {
    return () => {
      if (newPhotoPreviewUrl) URL.revokeObjectURL(newPhotoPreviewUrl);
    };
  }, [newPhotoPreviewUrl]);

  async function choosePhotoFile(file: File | null) {
    if (!file) return;
    try {
      const shrunkPhoto = await shrinkImage(file);
      setNewPhoto(shrunkPhoto);
      setNewPhotoPreviewUrl(URL.createObjectURL(shrunkPhoto));
      setKeepExistingPhoto(false);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.photoLoadFailed));
    }
  }

  function removePhoto() {
    setNewPhoto(null);
    setNewPhotoPreviewUrl(null);
    setKeepExistingPhoto(false);
  }

  /** The photo to show in the sheet: the new one, or the kept existing one. */
  const shownPhotoUrl = newPhotoPreviewUrl ?? (keepExistingPhoto ? existingPhotoUrl : null);

  return {
    newPhoto,
    keepExistingPhoto,
    shownPhotoUrl,
    hasPhoto: shownPhotoUrl !== null,
    choosePhotoFile,
    removePhoto,
  };
}
