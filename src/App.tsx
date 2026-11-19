import { useMemo, useState } from "react";
import type { Item } from "./types";
import { useToasts } from "./components/common/Toasts";
import { useHashView } from "./hooks/useHashView";
import { NO_LOCATION_MESSAGE, useGeolocation } from "./hooks/useGeolocation";
import { useMapCamera } from "./hooks/useMapCamera";
import { useBenchesInView } from "./hooks/useBenchesInView";
import { useConnectionStatus } from "./hooks/useConnectionStatus";
import { useAddBenchFlow } from "./hooks/useAddBenchFlow";
import { BENCH_GONE_MESSAGE, useBenchActions } from "./hooks/useBenchActions";
import { useSharedBenchLink } from "./hooks/useSharedBenchLink";
import { useNearestBench } from "./hooks/useNearestBench";
import { useMinimumVisibleTime } from "./hooks/useMinimumVisibleTime";
import Navbar from "./components/layout/Navbar";
import FloatingMenu from "./components/layout/FloatingMenu";
import MapView from "./components/map/MapView";
import { LoadingBenchesPill, PlacingBar } from "./components/map/MapOverlays";
import AboutPage from "./components/about/AboutPage";
import BenchSheet from "./components/bench/BenchSheet";
import AddBenchSheet from "./components/add/AddBenchSheet";
import UpdateBenchSheet from "./components/update/UpdateBenchSheet";
import LeftoverDialog from "./components/dialogs/LeftoverDialog";
import ShareDialog from "./components/dialogs/ShareDialog";
import classes from "./App.module.css";

/** Once shown, the "loading benches" pill stays until its drawing animation has finished. */
const LOADING_PILL_MIN_VISIBLE_MS = 2000;

/** After publishing or updating: offer to share that bench. */
interface SharePrompt {
  benchId: string;
  message: string;
}

/**
 * The app screen: navbar, map, and at most one sheet (bench / add / update) next to or over the map.
 * All logic lives in hooks (src/hooks); this component only connects them and lays out the screen.
 */
export default function App() {
  const toast = useToasts();
  const currentView = useHashView();
  const { position: userPosition, accuracyMeters } = useGeolocation(() => toast.info(NO_LOCATION_MESSAGE));
  const camera = useMapCamera();

  const [selectedBenchId, setSelectedBenchId] = useState<string | null>(null);
  const [sharePrompt, setSharePrompt] = useState<SharePrompt | null>(null);

  const benchActions = useBenchActions({
    onBenchClosed: () => setSelectedBenchId(null),
    onBenchReplaced: (benchId, message) => setSharePrompt({ benchId, message }),
  });

  const benches = useBenchesInView({
    onBenchDeleted: (benchId) => {
      const deletedByThisUser = benchActions.consumeOwnDeletion(benchId);
      // Someone else took the bench we are looking at: explain why it disappeared
      if (benchId === selectedBenchId && !deletedByThisUser) toast.info(BENCH_GONE_MESSAGE);
      setSelectedBenchId((current) => (current === benchId ? null : current));
    },
  });
  useConnectionStatus(benches.reload);

  const addFlow = useAddBenchFlow({
    userPosition,
    userAccuracyMeters: accuracyMeters,
    visibleBounds: benches.visibleBounds,
    focusOn: camera.focusOn,
    onPublished: (benchId) => setSharePrompt({ benchId, message: "מלכ/ה כבר נדאג למצוא לפריט בית חדש" }),
  });

  /** Only one panel at a time: opening a bench closes the add flow, the update sheet and the leftover question. */
  function showBench(bench: Item) {
    addFlow.close();
    benchActions.reset();
    setSelectedBenchId(bench.id);
    camera.focusOn([bench.lat, bench.lng]);
  }

  /** A bench found outside the current list (shared link, nearest bench): remember it, then show it. */
  function rememberAndShowBench(bench: Item) {
    benches.rememberBench(bench);
    showBench(bench);
  }

  function openAddFlow() {
    setSelectedBenchId(null);
    benchActions.reset();
    addFlow.open();
  }

  const { openedFromLink } = useSharedBenchLink(rememberAndShowBench);
  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: openedFromLink,
    onShowBench: rememberAndShowBench,
    onRememberBench: benches.rememberBench,
    fitToPoints: camera.fitToPoints,
  });

  const isLoadingPillVisible = useMinimumVisibleTime(benches.isSlowUserLoad && currentView === "map", LOADING_PILL_MIN_VISIBLE_MS);

  const benchList = useMemo(() => [...benches.benchesById.values()], [benches.benchesById]);
  const selectedBench = selectedBenchId ? benches.benchesById.get(selectedBenchId) ?? null : null;
  const { pendingUpdate, leftoverQuestionBench } = benchActions;
  const isAnySheetOpen = selectedBench !== null || addFlow.isOpen || pendingUpdate !== null;

  function handleBenchClick(benchId: string) {
    const bench = benches.benchesById.get(benchId);
    if (bench) showBench(bench);
  }

  return (
    <div className={classes.app}>
      <Navbar currentView={currentView} />

      <div className={classes.stage} data-has-sheet={isAnySheetOpen || undefined} data-placing={addFlow.isPlacingOnMap || undefined}>
        {/* The page is shown above the map (the map stays mounted), so position and zoom are kept */}
        {currentView === "about" && <AboutPage />}

        <div className={classes.mapArea}>
          <MapView
            benches={benchList}
            selectedBenchId={selectedBenchId}
            userPosition={userPosition}
            newBenchLocation={addFlow.chosenLocation}
            isPlacingNewBench={addFlow.isPlacingOnMap}
            focusRequest={camera.focusRequest}
            fitRequest={camera.fitRequest}
            recenterRequestId={camera.recenterRequestId}
            skipFirstCenter={openedFromLink}
            onNewBenchMoved={addFlow.moveToMapPoint}
            onBenchClick={handleBenchClick}
            onBoundsChange={benches.handleBoundsChange}
          />
          <div className={classes.floatingMenu}>
            <FloatingMenu
              showAddButton={!addFlow.isOpen}
              onAdd={openAddFlow}
              onNearestBench={goToNearestBench}
              onRecenter={() => (userPosition ? camera.recenterOnUser() : toast.info("מחפשים מיקום..."))}
            />
          </div>
          {isLoadingPillVisible && <LoadingBenchesPill />}
          {addFlow.isPlacingOnMap && <PlacingBar onConfirm={() => addFlow.setIsPlacingOnMap(false)} />}
        </div>

        {selectedBench && !pendingUpdate && (
          <BenchSheet
            bench={selectedBench}
            userPosition={userPosition}
            onTook={benchActions.tookFromBench}
            onAdded={benchActions.addedToBench}
            onMissing={benchActions.reportMissing}
            onClose={() => setSelectedBenchId(null)}
          />
        )}

        {pendingUpdate && (
          <UpdateBenchSheet
            key={pendingUpdate.bench.id}
            bench={pendingUpdate.bench}
            mode={pendingUpdate.mode}
            onSubmit={benchActions.submitUpdate}
            onClose={benchActions.cancelUpdate}
          />
        )}

        {addFlow.isOpen && (
          <AddBenchSheet
            locationLabel={addFlow.locationLabel}
            isResolvingAddress={addFlow.isResolvingAddress}
            isCurrentLocation={addFlow.locationSource === "current"}
            isChosenOnMap={addFlow.locationSource === "map"}
            canUseCurrentLocation={userPosition !== null}
            isPlacingOnMap={addFlow.isPlacingOnMap}
            debugInfo={addFlow.debugInfo}
            onSubmit={addFlow.publish}
            onSearchAddress={addFlow.searchAddress}
            onUseCurrentLocation={addFlow.switchToCurrentLocation}
            onChooseOnMap={() => addFlow.setIsPlacingOnMap(true)}
            onClose={addFlow.close}
          />
        )}
      </div>

      {sharePrompt && <ShareDialog benchId={sharePrompt.benchId} message={sharePrompt.message} onClose={() => setSharePrompt(null)} />}
      {leftoverQuestionBench && (
        <LeftoverDialog onAnswer={benchActions.answerLeftoverQuestion} onClose={benchActions.cancelLeftoverQuestion} />
      )}
    </div>
  );
}
