import { useState } from "react";
import { Button, CloseButton, Input, Paper, Text, Textarea } from "@mantine/core";
import type { BenchDraft, Item, UpdateMode } from "../../types";
import { usePhotoDraft } from "../../hooks/usePhotoDraft";
import BenchLoader from "../common/BenchLoader";
import PhotoField from "../common/PhotoField";
import { Sheet, SheetHeader } from "../common/Sheet";
import classes from "../common/Sheet.module.css";

interface Props {
  bench: Item;
  /** took: something was taken and something is left. added: something was added and the bench stays. */
  mode: UpdateMode;
  onSubmit: (update: BenchDraft & { keepExistingPhoto: boolean }) => Promise<void>;
  onClose: () => void;
}

/**
 * Update an existing bench: same place, new description (and photo, if wanted). The old bench is replaced.
 * After "took" we start without the old photo (it is no longer right). After "added" the old photo stays until replaced.
 */
export default function UpdateBenchSheet({ bench, mode, onSubmit, onClose }: Props) {
  const photoDraft = usePhotoDraft(mode === "added" ? bench.photo_url : null);
  const [description, setDescription] = useState(bench.description ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // A photo or a description is required
  const canSubmit = (photoDraft.hasPhoto || description.trim().length > 0) && !isSubmitting;

  async function submit() {
    setIsSubmitting(true);
    try {
      await onSubmit({
        photo: photoDraft.newPhoto,
        keepExistingPhoto: photoDraft.keepExistingPhoto,
        description: description.trim(),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Sheet variant="tall">
      <SheetHeader
        title={mode === "took" ? "מה נשאר על הספסל?" : "מה הוספת לספסל?"}
        actions={
          <>
            <Button size="sm" color="sage" disabled={!canSubmit} onClick={submit}>
              {isSubmitting ? <><BenchLoader size={16} label="מעדכנים" /> מעדכנים...</> : "עדכון"}
            </Button>
            <CloseButton onClick={onClose} aria-label="סגירה" />
          </>
        }
      />

      <PhotoField photoUrl={photoDraft.shownPhotoUrl} onFileChosen={photoDraft.choosePhotoFile} onRemove={photoDraft.removePhoto} />

      <Textarea
        label="תיאור"
        minRows={2}
        maxLength={500}
        placeholder="תארו מה יש עכשיו על הספסל"
        value={description}
        onChange={(event) => setDescription(event.currentTarget.value)}
      />

      {/* The location is fixed: the new bench replaces the old one at the same place */}
      <Input.Wrapper label="מיקום">
        <Paper withBorder p="12px 14px" bg="white">
          <Text className={classes.address}>{bench.address ?? "אותו מקום של הספסל"}</Text>
        </Paper>
      </Input.Wrapper>
    </Sheet>
  );
}
