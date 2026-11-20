import { useEffect } from "react";
import { usePublishBench } from "./hooks/usePublishBench";
import { useNewBenchSpot } from "./hooks/useNewBenchSpot";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { recallMapView } from "../../../lib/lastMapView";
import { MESSAGES } from "../../../lib/messages";
import { useNewBenchStore } from "../../../stores/newBenchStore";
import { useUserLocationStore } from "../../../stores/userLocationStore";
import AddBenchSheet from "./components/AddBenchSheet";
import { openShareDialog } from "../../../components/dialogs/openShareDialog";

/**
 * `#/add`: post a new bench. The spot is shared with the map (which draws the pin) through the new-bench store; the
 * form (photo, description) is local to the sheet. Opening starts fresh, and closing forgets everything.
 */
export default function AddPage() {
  const nav = usePanelNavigation();
  const spot = useNewBenchSpot();
  const publish = usePublishBench(spot, (bench) => {
    nav.closePanel();
    openShareDialog(bench, MESSAGES.publishThanks);
  });

  useEffect(() => {
    const store = useNewBenchStore.getState();
    store.reset();
    // Without a GPS position, start from where the map looks now (and stay there)
    if (!useUserLocationStore.getState().position) store.pickOnMap(recallMapView()?.center ?? DEFAULT_MAP_CENTER);
    return store.reset;
  }, []);

  return <AddBenchSheet spot={spot} onPublish={publish} onClose={nav.closePanel} />;
}
