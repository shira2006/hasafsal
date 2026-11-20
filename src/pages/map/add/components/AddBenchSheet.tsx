import { useBenchForm } from "../../../../hooks/form/useBenchForm";
import type { NewBenchSpot } from "../hooks/useNewBenchSpot";
import type { BenchDraft } from "../../../../types";
import BenchFormSheet from "../../../../components/form/BenchFormSheet";
import LocationField from "./LocationField";

interface Props {
  /** Where the new bench goes (from useNewBenchSpot): its address, searching, placing on the map */
  spot: NewBenchSpot;
  onPublish: (draft: BenchDraft) => Promise<void>;
  onClose: () => void;
}

/**
 * "מצאת ספסל?": post a new bench. Photo (optional), one description (the items + where exactly),
 * and the location (current location by default). A photo or a description is required.
 * The form (photo, description) is local to this sheet; the location comes from `spot`.
 */
export default function AddBenchSheet({ spot, onPublish, onClose }: Props) {
  const form = useBenchForm();

  return (
    <BenchFormSheet
      title="הוספת מיקום לספסל"
      submitLabel="פרסום"
      busyLabel="מעלים..."
      // One paragraph about both the items and where exactly they are
      descriptionPlaceholder="תארו את הפריטים, ואיפה בדיוק למצוא אותם"
      form={form}
      onSubmit={({ photo, description }) => onPublish({ photo, description })}
      onClose={onClose}
      // While the user places the pin on the map, the sheet hides on mobile so the whole map is visible
      isHiddenOnMobile={spot.isPlacing}
    >
      <LocationField
        locationLabel={spot.label}
        isResolvingAddress={spot.isResolvingAddress}
        isCurrentLocation={spot.source === "current"}
        isChosenOnMap={spot.source === "map"}
        canUseCurrentLocation={spot.canUseCurrentLocation}
        debugInfo={spot.debugInfo}
        onSearch={spot.searchAddress}
        onUseCurrentLocation={spot.useCurrentLocation}
        onChooseOnMap={spot.startPlacing}
      />
    </BenchFormSheet>
  );
}
