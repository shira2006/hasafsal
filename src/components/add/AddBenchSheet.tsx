import { useState } from "react";
import { Button, CloseButton, Textarea } from "@mantine/core";
import type { BenchDraft } from "../../types";
import { usePhotoDraft } from "../../hooks/usePhotoDraft";
import BenchLoader from "../common/BenchLoader";
import PhotoField from "../common/PhotoField";
import { Sheet, SheetHeader } from "../common/Sheet";
import LocationField from "./LocationField";

interface Props {
  locationLabel: string;
  isResolvingAddress: boolean;
  isCurrentLocation: boolean;
  isChosenOnMap: boolean;
  canUseCurrentLocation: boolean;
  /** While the user places the pin on the map, the sheet hides on mobile */
  isPlacingOnMap: boolean;
  debugInfo?: string;
  onSubmit: (draft: BenchDraft) => Promise<void>;
  onSearchAddress: (query: string) => Promise<boolean>;
  onUseCurrentLocation: () => void;
  onChooseOnMap: () => void;
  onClose: () => void;
}

/**
 * "מצאת ספסל?": post a new bench. Photo (optional), one description (the items + where exactly),
 * and the location (current location by default). A photo or a description is required.
 */
export default function AddBenchSheet({
  locationLabel,
  isResolvingAddress,
  isCurrentLocation,
  isChosenOnMap,
  canUseCurrentLocation,
  isPlacingOnMap,
  debugInfo,
  onSubmit,
  onSearchAddress,
  onUseCurrentLocation,
  onChooseOnMap,
  onClose,
}: Props) {
  const photoDraft = usePhotoDraft();
  const [description, setDescription] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  const canPublish = (photoDraft.hasPhoto || description.trim().length > 0) && !isPublishing;

  async function publish() {
    setIsPublishing(true);
    try {
      await onSubmit({ photo: photoDraft.newPhoto, description: description.trim() });
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <Sheet isHiddenOnMobile={isPlacingOnMap}>
      <SheetHeader
        title="הוספת מיקום לספסל"
        actions={
          <>
            <Button size="sm" color="sage" disabled={!canPublish} onClick={publish}>
              {isPublishing ? <><BenchLoader size={16} label="מעלים" /> מעלים...</> : "פרסום"}
            </Button>
            <CloseButton onClick={onClose} aria-label="סגירה" />
          </>
        }
      />

      <PhotoField photoUrl={photoDraft.shownPhotoUrl} onFileChosen={photoDraft.choosePhotoFile} onRemove={photoDraft.removePhoto} />

      {/* One paragraph about both the items and where exactly they are */}
      <Textarea
        label="תיאור"
        minRows={2}
        maxLength={500}
        placeholder="תארו את הפריטים, ואיפה בדיוק למצוא אותם"
        value={description}
        onChange={(event) => setDescription(event.currentTarget.value)}
      />

      <LocationField
        locationLabel={locationLabel}
        isResolvingAddress={isResolvingAddress}
        isCurrentLocation={isCurrentLocation}
        isChosenOnMap={isChosenOnMap}
        canUseCurrentLocation={canUseCurrentLocation}
        debugInfo={debugInfo}
        onSearch={onSearchAddress}
        onUseCurrentLocation={onUseCurrentLocation}
        onChooseOnMap={onChooseOnMap}
      />
    </Sheet>
  );
}
