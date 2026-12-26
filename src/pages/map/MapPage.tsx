import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useOutlet } from "react-router";
import { useBenchesRealtime } from "../../hooks/api/useBenchesRealtime";
import { useView } from "../../hooks/routing/useView";
import { useWatchUserLocation } from "../../stores/userLocationStore";
import { useIsPlacing } from "./add/hooks/useNewBenchPick";
import Board from "./board/Board";
import BoardToolbar from "./board/BoardToolbar";
import ViewDock from "./components/ViewDock";
import { useBoardBenches } from "./hooks/useBoardBenches";
import { useSwitchView } from "./hooks/useSwitchView";
import classes from "./MapPage.module.css";

/** The map library is big, so it is a file of its own that loads after the board is on the screen */
const MapView = lazy(() => import("./components/MapView"));
const MAP_LOAD_DELAY_MS = 700;

/** True from the start when the map is what the user opened, otherwise a moment after the board is shown. */
function useShouldLoadMap(isMapOpen: boolean) {
  const [isTime, setIsTime] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsTime(true), MAP_LOAD_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
  return isMapOpen || isTime;
}

/** React 18 knows `inert` only as a plain attribute. */
const inertWhen = (isInert: boolean) => (isInert ? { inert: "" } : {});

/**
 * The home screen, and the layout of its panels (a bench, the update sheet, the add sheet): the cork board with the
 * notices near the user, and the map behind it. Which one is in front is in the URL (see useView). Opening the map
 * slides the board up; both stay mounted, so switching is immediate and keeps the place in each.
 */
export default function MapPage() {
  useWatchUserLocation();
  useBenchesRealtime();
  const view = useView();
  const panel = useOutlet(); // the open panel, or null at "/"
  const isPlacing = useIsPlacing();
  const board = useBoardBenches();
  const boardRef = useRef<HTMLElement>(null);
  const switchView = useSwitchView(boardRef, board.shown);
  const shouldLoadMap = useShouldLoadMap(view === "map");
  const hasPanel = panel !== null;

  return (
    <div className={classes.page} data-view={view} data-has-panel={hasPanel || undefined} data-placing={isPlacing || undefined}>
      <div {...inertWhen(hasPanel && view === "board")}>
        <BoardToolbar board={board} view={view} />
      </div>
      <div className={classes.stage}>
        <div className={classes.map} {...inertWhen(view === "board")}>
          {shouldLoadMap && (
            <Suspense fallback={null}>
              <MapView />
            </Suspense>
          )}
        </div>
        <main ref={boardRef} className={classes.board} {...inertWhen(view === "map" || hasPanel)}>
          <Board board={board} />
        </main>
        {!hasPanel && <ViewDock view={view} shown={board.shown} onSwitch={switchView} />}
        {panel}
      </div>
    </div>
  );
}
