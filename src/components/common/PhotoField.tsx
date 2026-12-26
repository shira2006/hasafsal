import { useRef } from "react";
import { Anchor, Button, FileButton, Group, Image, Input } from "@mantine/core";
import { MEDIA_QUERIES } from "../../theme/breakpoints";
import { CameraIcon } from "./icons";
import classes from "./Sheet.module.css";

// On touch devices (phones) a small "choose from gallery" link is added. On desktop only the main button (file dialog).
const IS_TOUCH_DEVICE = typeof window !== "undefined" && !!window.matchMedia?.(MEDIA_QUERIES.touchDevice).matches;

interface Props {
  /** Preview of the current photo, or null (then only the add button is shown) */
  photoUrl: string | null;
  onFileChosen: (file: File | null) => void;
  onRemove: () => void;
}

/** The "photo" field of the add and update sheets: preview, add/replace, remove. */
export default function PhotoField({ photoUrl, onFileChosen, onRemove }: Props) {
  return (
    <Input.Wrapper label="תמונה">
      {photoUrl && <Image className={classes.preview} src={photoUrl} alt="תצוגה מקדימה" radius={0} />}
      <Group gap={10} mt={photoUrl ? 6 : 0}>
        <PhotoPicker isReplacing={photoUrl !== null} onFileChosen={onFileChosen} />
        {photoUrl && (
          <Button size="sm" variant="subtle" color="ink" onClick={onRemove}>
            הסרה
          </Button>
        )}
      </Group>
    </Input.Wrapper>
  );
}

/**
 * Add a photo: the main button opens the CAMERA directly (`capture`), because on Android a plain file input
 * often shows only the gallery. Next to it, a small link opens the gallery.
 */
function PhotoPicker({ isReplacing, onFileChosen }: { isReplacing: boolean; onFileChosen: (file: File | null) => void }) {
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
          <Button {...props} variant="default" leftSection={<CameraIcon />}>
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
