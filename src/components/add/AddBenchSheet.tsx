import type { AddBenchFlow } from "../../hooks/add/useAddBenchFlow";
import { useBenchForm } from "../../hooks/add/useBenchForm";
import BenchFormSheet from "../form/BenchFormSheet";
import LocationField from "./LocationField";

interface Props {
  /** The location side of adding a bench (from useAddBenchFlow): where, its address, searching, publishing */
  flow: AddBenchFlow;
  onClose: () => void;
}

/**
 * "מצאת ספסל?": post a new bench. Photo (optional), one description (the items + where exactly),
 * and the location (current location by default). A photo or a description is required.
 * The form (photo, description) is local to this sheet; the location comes from `flow`.
 */
export default function AddBenchSheet({ flow, onClose }: Props) {
  const form = useBenchForm();

  return (
    <BenchFormSheet
      title="הוספת מיקום לספסל"
      submitLabel="פרסום"
      busyLabel="מעלים..."
      // One paragraph about both the items and where exactly they are
      descriptionPlaceholder="תארו את הפריטים, ואיפה בדיוק למצוא אותם"
      form={form}
      onSubmit={({ photo, description }) => flow.publish({ photo, description })}
      onClose={onClose}
      // While the user places the pin on the map, the sheet hides on mobile so the whole map is visible
      isHiddenOnMobile={flow.isPlacingOnMap}
    >
      <LocationField
        locationLabel={flow.locationLabel}
        isResolvingAddress={flow.isResolvingAddress}
        isCurrentLocation={flow.locationSource === "current"}
        isChosenOnMap={flow.locationSource === "map"}
        canUseCurrentLocation={flow.canUseCurrentLocation}
        debugInfo={flow.debugInfo}
        onSearch={flow.searchAddress}
        onUseCurrentLocation={flow.switchToCurrentLocation}
        onChooseOnMap={() => flow.setIsPlacingOnMap(true)}
      />
    </BenchFormSheet>
  );
}
