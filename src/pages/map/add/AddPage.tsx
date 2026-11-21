import BenchFormSheet, { type BenchFormCopy } from "../../../components/form/BenchFormSheet";
import { openShareDialog } from "../../../components/dialogs/dialogs";
import { usePublishBench } from "../../../hooks/api/benchMutations";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { MESSAGES } from "../../../lib/messages";
import LocationField from "./components/LocationField";
import { useNewBenchSpot, useStartPinWithoutGps } from "./hooks/useNewBenchSpot";

const COPY: BenchFormCopy = {
  title: "הוספת מיקום לספסל",
  submitLabel: "פרסום",
  busyLabel: "מעלים...",
  // One paragraph about both the items and where exactly they are
  descriptionPlaceholder: "תארו את הפריטים, ואיפה בדיוק למצוא אותם",
};

/**
 * `#/add` ("מצאת ספסל?"): post a new bench. Photo (optional), one description (the items + where exactly), and the
 * location (current location by default). A photo or a description is required.
 * The spot is shared with the map (which draws the pin) through the URL (`?pin=`, see lib/newBenchUrl.ts).
 * Closing the sheet forgets everything.
 */
export default function AddPage() {
  const nav = usePanelNavigation();
  const spot = useNewBenchSpot();
  useStartPinWithoutGps();

  const publish = usePublishBench({
    onPublished: (bench) => {
      nav.closePanel();
      openShareDialog(bench, MESSAGES.publishThanks);
    },
  });

  return (
    <BenchFormSheet
      copy={COPY}
      isSubmitting={publish.isPending}
      onSubmit={({ photo, description }) => {
        if (!spot.point) return;
        // The address is saved only if it was really found (not the generic "current location" text)
        publish.mutate({ photo, description, address: spot.address, lat: spot.point[0], lng: spot.point[1] });
      }}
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
