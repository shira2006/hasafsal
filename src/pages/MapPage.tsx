import { useState } from "react";
import { Outlet } from "react-router";
import { MESSAGES } from "../lib/messages";
import { isPanelRoute, selectedBenchIdOf } from "../lib/routes";
import { toast } from "../lib/toast";
import { useBenchesInBounds } from "../queries/benchQueries";
import { useBenchesRealtime } from "../queries/useBenchesRealtime";
import { useActiveRoute } from "../hooks/routing/useActiveRoute";
import { useAddBenchFlow } from "../hooks/add/useAddBenchFlow";
import { useCenterOnFirstFix } from "../hooks/map/useCenterOnFirstFix";
import { useDelayedFlag } from "../hooks/common/useDelayedFlag";
import { useMapViewport } from "../hooks/map/useMapViewport";
import { useNearestBench } from "../hooks/bench/useNearestBench";
import { usePanelNavigation } from "../hooks/routing/usePanelNavigation";
import { useUserAccuracy, useUserPosition, useWatchUserLocation } from "../stores/userLocationStore";
import FloatingMenu from "../components/map/FloatingMenu";
import MapView from "../components/map/MapView";
import { LoadingBenchesPill, PlacingBar } from "../components/map/MapOverlays";
import { openShareDialog } from "../components/dialogs/openShareDialog";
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

  useWatchUserLocation();
  const userPosition = useUserPosition();
  const accuracyMeters = useUserAccuracy();

  // The map already has its place: either we were opened straight on a bench (a shared link), or the user is coming
  // back from another page and the map restored where it was looking. Then do not jump to the user's position.
  const [openedOnBench] = useState(() => selectedBenchId !== null);
  const viewport = useMapViewport();
  const mapHasItsPlace = openedOnBench || viewport.initialView !== null;
  useCenterOnFirstFix(viewport.centerOn, userPosition, mapHasItsPlace);

  // The benches of the visible area (a cached query), kept up to date by Realtime. When a bench is deleted, the panel
  // that shows it notices by itself (it is derived from the same data) and leaves: see BenchPage.
  const { benches, isLoadingArea } = useBenchesInBounds(viewport.bounds);
  useBenchesRealtime();
  // The "loading benches" pill: only for a slow load of a new area, and only after the USER moved the map
  const isSlowLoad = useDelayedFlag(isLoadingArea, 400);

  const addFlow = useAddBenchFlow({
    isOpen: route.type === "add",
    userPosition,
    userAccuracyMeters: accuracyMeters,
    mapCenter: viewport.center,
    mapBounds: viewport.bounds,
    focusOn: viewport.focusOn,
    onPublished: (bench) => {
      nav.closePanel();
      openShareDialog(bench, MESSAGES.publishThanks);
    },
  });

  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: mapHasItsPlace,
    onShowBench: (bench) => nav.openBench(bench.id),
    fitToPoints: viewport.fitToPoints,
  });

  const outletContext: MapPageContext = {
    focusOn: viewport.focusOn,
    addFlow,
  };

  return (
    <div className={classes.stage} data-has-sheet={isPanelRoute(route) || undefined} data-placing={addFlow.isPlacingOnMap || undefined}>
      <div className={classes.mapArea}>
        <MapView
          benches={benches}
          selectedBenchId={selectedBenchId}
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
        <LoadingBenchesPill isLoading={isSlowLoad && !viewport.movedByApp} />
        {addFlow.isPlacingOnMap && <PlacingBar onConfirm={() => addFlow.setIsPlacingOnMap(false)} />}
      </div>

      {/* The panel for the current URL (bench, update or add); nothing at "/" */}
      <Outlet context={outletContext} />
    </div>
  );
}
