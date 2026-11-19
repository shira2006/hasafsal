import { Button, Group, Image, Input } from "@mantine/core";
import PhotoPicker from "./PhotoPicker";
import classes from "./Sheet.module.css";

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
      {photoUrl && <Image className={classes.preview} src={photoUrl} alt="תצוגה מקדימה" radius="lg" />}
      <Group gap={10} mt={photoUrl ? 6 : 0}>
        <PhotoPicker isReplacing={photoUrl !== null} onFileChosen={onFileChosen} />
        {photoUrl && (
          <Button size="sm" onClick={onRemove}>
            הסרה
          </Button>
        )}
      </Group>
    </Input.Wrapper>
  );
}
