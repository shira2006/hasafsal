import type { BenchDraft } from "../../types";
import { useBenchForm } from "../../hooks/useBenchForm";
import BenchFormSheet from "../form/BenchFormSheet";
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
  const form = useBenchForm();

  return (
    <BenchFormSheet
      title="הוספת מיקום לספסל"
      submitLabel="פרסום"
      busyLabel="מעלים..."
      // One paragraph about both the items and where exactly they are
      descriptionPlaceholder="תארו את הפריטים, ואיפה בדיוק למצוא אותם"
      form={form}
      onSubmit={({ photo, description }) => onSubmit({ photo, description })}
      onClose={onClose}
      isHiddenOnMobile={isPlacingOnMap}
    >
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
    </BenchFormSheet>
  );
}
