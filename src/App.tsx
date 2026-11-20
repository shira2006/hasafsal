import { useState } from "react";
import type { Item } from "./types";
import { MESSAGES } from "./lib/messages";
import { openedWithBenchLink } from "./lib/share";
import { useToasts } from "./hooks/useToasts";
import { useHashView } from "./hooks/useHashView";
import { useGeolocation } from "./hooks/useGeolocation";
import { useMapCamera } from "./hooks/useMapCamera";
import { useActivePanel } from "./hooks/useActivePanel";
import { useBenchesInView } from "./hooks/useBenchesInView";
import { useConnectionStatus } from "./hooks/useConnectionStatus";
import { useAddBenchFlow } from "./hooks/useAddBenchFlow";
import { useBenchActions } from "./hooks/useBenchActions";
import { useSharedBenchLink } from "./hooks/useSharedBenchLink";
import { useNearestBench } from "./hooks/useNearestBench";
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

/** After publishing or updating: offer to share that bench. */
interface SharePrompt {
  benchId: string;
  message: string;
}

/**
 * The app screen: navbar, map, and at most one panel (bench / update / add) next to or over the map.
 * All logic lives in hooks (src/hooks); this component only connects them and lays out the screen.
 */
export default function App() {
  const toast = useToasts();
  const currentView = useHashView();
  const { position: userPosition, accuracyMeters } = useGeolocation(() => toast.info(MESSAGES.noLocationAccess));

  // Opened from a shared bench link: the map starts on that bench, not on the user
  const [openedFromLink] = useState(openedWithBenchLink);
  const camera = useMapCamera({ userPosition, skipFirstCenter: openedFromLink });

  const { panel, selectedBenchId, ...panels } = useActivePanel();
  const [sharePrompt, setSharePrompt] = useState<SharePrompt | null>(null);

  const benchActions = useBenchActions({
    onStartUpdate: panels.startUpdate,
    onBenchClosed: panels.closePanel,
    onBenchReplaced: (benchId, message) => setSharePrompt({ benchId, message }),
  });

  const benches = useBenchesInView({
    onBenchDeleted: (benchId) => {
      const deletedByThisUser = benchActions.consumeOwnDeletion(benchId);
      if (benchId !== selectedBenchId) return;
      // Someone else took the bench we are looking at (or updating): explain why it disappeared
      if (!deletedByThisUser) toast.info(MESSAGES.benchGone);
      panels.closePanel();
    },
  });
  useConnectionStatus(benches.reload);

  const addFlow = useAddBenchFlow({
    isOpen: panel.type === "add",
    userPosition,
    userAccuracyMeters: accuracyMeters,
    visibleBounds: benches.visibleBounds,
    focusOn: camera.focusOn,
    onPublished: (benchId) => {
      panels.closePanel();
      setSharePrompt({ benchId, message: MESSAGES.publishThanks });
    },
  });

  function showBench(bench: Item) {
    benchActions.cancelLeftoverQuestion();
    panels.showBench(bench.id);
    camera.focusOn([bench.lat, bench.lng]);
  }

  /** A bench found outside the current list (shared link, nearest bench): remember it, then show it. */
  function rememberAndShowBench(bench: Item) {
    benches.rememberBench(bench);
    showBench(bench);
  }

  function handleBenchClick(benchId: string) {
    const bench = benches.benchesById.get(benchId);
    if (bench) showBench(bench);
  }

  function openAddFlow() {
    benchActions.cancelLeftoverQuestion();
    if (addFlow.open()) panels.startAdd();
  }

  useSharedBenchLink(rememberAndShowBench);
  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: openedFromLink,
    onShowBench: rememberAndShowBench,
    onRememberBench: benches.rememberBench,
    fitToPoints: camera.fitToPoints,
  });

  const shownBench = panel.type === "bench" ? (benches.benchesById.get(panel.benchId) ?? null) : null;

  return (
    <div className={classes.app}>
      <Navbar />

      <div className={classes.stage} data-has-sheet={panel.type !== "none" || undefined} data-placing={addFlow.isPlacingOnMap || undefined}>
        {/* The page is shown above the map (the map stays mounted), so position and zoom are kept */}
        {currentView === "about" && <AboutPage />}

        <div className={classes.mapArea}>
          <MapView
            benches={benches.benches}
            selectedBenchId={selectedBenchId}
            userPosition={userPosition}
            newBenchLocation={addFlow.chosenLocation}
            isPlacingNewBench={addFlow.isPlacingOnMap}
            camera={camera}
            onNewBenchMoved={addFlow.moveToMapPoint}
            onBenchClick={handleBenchClick}
            onBoundsChange={benches.handleBoundsChange}
          />
          <div className={classes.floatingMenu}>
            <FloatingMenu
              showAddButton={panel.type !== "add"}
              onAdd={openAddFlow}
              onNearestBench={goToNearestBench}
              onRecenter={() => (userPosition ? camera.recenterOnUser() : toast.info(MESSAGES.lookingForLocation))}
            />
          </div>
          <LoadingBenchesPill isLoading={benches.isSlowUserLoad} />
          {addFlow.isPlacingOnMap && <PlacingBar onConfirm={() => addFlow.setIsPlacingOnMap(false)} />}
        </div>

        {shownBench && (
          <BenchSheet
            bench={shownBench}
            userPosition={userPosition}
            onTook={benchActions.tookFromBench}
            onAdded={benchActions.addedToBench}
            onMissing={benchActions.reportMissing}
            onClose={panels.closePanel}
          />
        )}

        {panel.type === "update" && (
          <UpdateBenchSheet
            key={panel.bench.id}
            bench={panel.bench}
            mode={panel.mode}
            onSubmit={(draft) => benchActions.submitUpdate(panel.bench, panel.mode, draft)}
            onClose={() => panels.showBench(panel.bench.id)}
          />
        )}

        {panel.type === "add" && (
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
            onClose={panels.closePanel}
          />
        )}
      </div>

      {sharePrompt && <ShareDialog benchId={sharePrompt.benchId} message={sharePrompt.message} onClose={() => setSharePrompt(null)} />}
      {benchActions.leftoverQuestionBench && (
        <LeftoverDialog onAnswer={benchActions.answerLeftoverQuestion} onClose={benchActions.cancelLeftoverQuestion} />
      )}
    </div>
  );
}
