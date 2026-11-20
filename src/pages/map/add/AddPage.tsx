import { useEffect } from "react";
import { useLocation } from "react-router";
import BenchFormSheet from "../../../components/form/BenchFormSheet";
import { openShareDialog } from "../../../components/dialogs/dialogs";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { useBenchForm } from "../../../hooks/form/useBenchForm";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { mapViewInSearch, parseMapView } from "../../../lib/mapUrl";
import { MESSAGES } from "../../../lib/messages";
import { useNewBenchStore } from "../../../stores/newBenchStore";
import { useUserLocationStore } from "../../../stores/userLocationStore";
import LocationField from "./components/LocationField";
import { useNewBenchSpot } from "./hooks/useNewBenchSpot";
import { usePublishBench } from "./hooks/usePublishBench";

/**
 * `#/add` ("מצאת ספסל?"): post a new bench. Photo (optional), one description (the items + where exactly), and the
 * location (current location by default). A photo or a description is required.
 * The spot is shared with the map (which draws the pin) through the new-bench store; the form (photo, description)
 * is local to this sheet. Opening starts fresh, and closing forgets everything.
 */
export default function AddPage() {
  const nav = usePanelNavigation();
  const form = useBenchForm();
  const spot = useNewBenchSpot();
  const publish = usePublishBench(spot, (bench) => {
    nav.closePanel();
    openShareDialog(bench, MESSAGES.publishThanks);
  });

  const locationRef = useLatestRef(useLocation());
  useEffect(() => {
    const store = useNewBenchStore.getState();
    store.reset();
    // Without a GPS position, start from where the map looks now (it is in the URL), and stay there
    if (!useUserLocationStore.getState().position) {
      store.pickOnMap(parseMapView(mapViewInSearch(locationRef.current.search))?.center ?? DEFAULT_MAP_CENTER);
    }
    return store.reset;
  }, [locationRef]);

  return (
    <BenchFormSheet
      title="הוספת מיקום לספסל"
      submitLabel="פרסום"
      busyLabel="מעלים..."
      // One paragraph about both the items and where exactly they are
      descriptionPlaceholder="תארו את הפריטים, ואיפה בדיוק למצוא אותם"
      form={form}
      onSubmit={({ photo, description }) => publish({ photo, description })}
      onClose={nav.closePanel}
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
