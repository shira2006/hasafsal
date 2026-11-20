import { useState } from "react";
import { Outlet } from "react-router";
import { MESSAGES } from "../lib/messages";
import { consumeOwnDeletion } from "../lib/ownDeletions";
import { isPanelRoute, selectedBenchIdOf } from "../lib/routes";
import { toast } from "../lib/toast";
import { useActiveRoute } from "../hooks/routing/useActiveRoute";
import { useAddBenchFlow } from "../hooks/add/useAddBenchFlow";
import { useBenchesInView } from "../hooks/map/useBenchesInView";
import { useCenterOnFirstFix } from "../hooks/map/useCenterOnFirstFix";
import { useConnectionStatus } from "../hooks/common/useConnectionStatus";
import { useGeolocation } from "../hooks/map/useGeolocation";
import { useMapViewport } from "../hooks/map/useMapViewport";
import { useNearestBench } from "../hooks/bench/useNearestBench";
import { usePanelNavigation } from "../hooks/routing/usePanelNavigation";
import { useSharePrompt } from "../hooks/share/useSharePrompt";
import type { Item } from "../types";
import FloatingMenu from "../components/map/FloatingMenu";
import MapView from "../components/map/MapView";
import { LoadingBenchesPill, PlacingBar } from "../components/map/MapOverlays";
import ShareDialog from "../components/dialogs/ShareDialog";
import type { MapPageContext } from "./MapPageContext";
import classes from "./MapPage.module.css";

/**
 * The map and everything the map needs: the user's position, the visible area, the benches, the add flow's pin.
 * It is the layout of the map's screens: while the URL changes between them (map, a bench, update, add) it stays
 * mounted, and the panel for the current URL is drawn into the <Outlet />. The About page is a separate page (App.tsx).
 */
export default function MapPage() {
  const route = useActiveRoute();
  const nav = usePanelNavigation();
  const selectedBenchId = selectedBenchIdOf(route);

  const { position: userPosition, accuracyMeters } = useGeolocation(() => toast.info(MESSAGES.noLocationAccess));

  // The map already has its place: either we were opened straight on a bench (a shared link), or the user is coming
  // back from another page and the map restored where it was looking. Then do not jump to the user's position.
  const [openedOnBench] = useState(() => selectedBenchId !== null);
  const viewport = useMapViewport();
  const mapHasItsPlace = openedOnBench || viewport.initialView !== null;
  useCenterOnFirstFix(viewport.centerOn, userPosition, mapHasItsPlace);

  const sharePrompt = useSharePrompt();

  const benches = useBenchesInView({
    bounds: viewport.bounds,
    onBenchDeleted: (benchId) => {
      // We removed it ourselves: the code that did it closes the panel and shows the message
      if (consumeOwnDeletion(benchId)) return;
      if (benchId !== selectedBenchId) return;
      // Someone else took the bench we are looking at (or updating): explain why it disappeared
      toast.info(MESSAGES.benchGone);
      nav.closePanel();
    },
  });
  useConnectionStatus(benches.reload);

  const addFlow = useAddBenchFlow({
    isOpen: route.type === "add",
    userPosition,
    userAccuracyMeters: accuracyMeters,
    mapCenter: viewport.center,
    mapBounds: viewport.bounds,
    focusOn: viewport.focusOn,
    onPublished: (benchId) => {
      nav.closePanel();
      sharePrompt.offerShare(benchId, MESSAGES.publishThanks);
    },
  });

  /** A bench found outside the current list (nearest bench): remember it, then open it. */
  function openFoundBench(bench: Item) {
    benches.rememberBench(bench);
    nav.openBench(bench.id);
  }

  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: mapHasItsPlace,
    onShowBench: openFoundBench,
    onRememberBench: benches.rememberBench,
    fitToPoints: viewport.fitToPoints,
  });

  const outletContext: MapPageContext = {
    userPosition,
    benches,
    focusOn: viewport.focusOn,
    addFlow,
    offerShare: sharePrompt.offerShare,
  };

  return (
    <>
      <div className={classes.stage} data-has-sheet={isPanelRoute(route) || undefined} data-placing={addFlow.isPlacingOnMap || undefined}>
        <div className={classes.mapArea}>
          <MapView
            benches={benches.benches}
            selectedBenchId={selectedBenchId}
            userPosition={userPosition}
            newBenchLocation={addFlow.chosenLocation}
            isPlacingNewBench={addFlow.isPlacingOnMap}
            viewport={viewport}
            onNewBenchMoved={addFlow.moveToMapPoint}
            onBenchClick={nav.openBench}
          />
          <div className={classes.floatingMenu}>
            <FloatingMenu
              showAddButton={route.type !== "add"}
              onAdd={nav.openAdd}
              onNearestBench={goToNearestBench}
              onRecenter={() => (userPosition ? viewport.centerOn(userPosition) : toast.info(MESSAGES.lookingForLocation))}
            />
          </div>
          <LoadingBenchesPill isLoading={benches.isSlowLoad && !viewport.movedByApp} />
          {addFlow.isPlacingOnMap && <PlacingBar onConfirm={() => addFlow.setIsPlacingOnMap(false)} />}
        </div>

        {/* The panel for the current URL, or the About page (drawn over the map) */}
        <Outlet context={outletContext} />
      </div>

      {sharePrompt.prompt && (
        <ShareDialog benchId={sharePrompt.prompt.benchId} message={sharePrompt.prompt.message} onClose={sharePrompt.dismiss} />
      )}
    </>
  );
}
