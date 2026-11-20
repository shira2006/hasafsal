import { useRef } from "react";
import { Anchor, Button, FileButton, Group } from "@mantine/core";
import { MEDIA_QUERIES } from "../../theme/breakpoints";
import { CameraIcon } from "./icons";

// On touch devices (phones) a small "choose from gallery" link is added. On desktop only the main button (file dialog).
const IS_TOUCH_DEVICE = typeof window !== "undefined" && !!window.matchMedia?.(MEDIA_QUERIES.touchDevice).matches;

interface Props {
  /** There is already a photo (the button replaces it) */
  isReplacing: boolean;
  onFileChosen: (file: File | null) => void;
}

/**
 * Add a photo: the main button opens the CAMERA directly (`capture`), because on Android a plain file input
 * often shows only the gallery. Next to it, a small link opens the gallery.
 */
export default function PhotoPicker({ isReplacing, onFileChosen }: Props) {
  const resetCameraInputRef = useRef<() => void>(null);
  const resetGalleryInputRef = useRef<() => void>(null);
  const buttonLabel = isReplacing ? (IS_TOUCH_DEVICE ? "צילום חדש" : "החלפת תמונה") : "הוספת תמונה";

  // Clear the inputs after each pick, so choosing the same file again still works
  function handleFile(file: File | null) {
    onFileChosen(file);
    resetCameraInputRef.current?.();
    resetGalleryInputRef.current?.();
  }

  return (
    <Group gap={12}>
      <FileButton accept="image/*" capture="environment" onChange={handleFile} resetRef={resetCameraInputRef}>
        {(props) => (
          <Button {...props} size="sm" color="butter" leftSection={<CameraIcon />}>
            {buttonLabel}
          </Button>
        )}
      </FileButton>
      {IS_TOUCH_DEVICE && (
        <FileButton accept="image/*" onChange={handleFile} resetRef={resetGalleryInputRef}>
          {(props) => (
            <Anchor component="button" type="button" fz="sm" {...props}>
              או בחירה מהגלריה
            </Anchor>
          )}
        </FileButton>
      )}
    </Group>
  );
}
