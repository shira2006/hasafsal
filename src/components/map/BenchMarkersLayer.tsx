import { Marker } from "react-leaflet";
import { useActiveRoute } from "../../hooks/routing/useActiveRoute";
import { usePanelNavigation } from "../../hooks/routing/usePanelNavigation";
import { useDelayedFlag } from "../../hooks/common/useDelayedFlag";
import { useUnexpiredBenches } from "../../hooks/bench/useBenchExpiry";
import { useMapBounds } from "../../hooks/map/useMapBounds";
import { selectedBenchIdOf } from "../../lib/routes";
import { useBenchesInBounds } from "../../queries/benchQueries";
import { useBenchesRealtime } from "../../queries/useBenchesRealtime";
import MapOverlay from "./MapOverlay";
import { LoadingBenchesPill } from "./MapOverlays";
import { benchPinIcon, selectedBenchPinIcon } from "./mapIcons";

/**
 * The hearts: the benches of the visible area (a cached query, kept up to date by Realtime), the heart of the bench
 * whose panel is open highlighted, and the "loading benches" pill. When a bench is deleted, the panel that shows it
 * notices by itself (it reads the same cache) and leaves: see BenchPage.
 */
export default function BenchMarkersLayer() {
  const selectedBenchId = selectedBenchIdOf(useActiveRoute());
  const nav = usePanelNavigation();

  const { bounds, movedByApp } = useMapBounds();
  const { benches: loadedBenches, isLoadingArea } = useBenchesInBounds(bounds);
  const benches = useUnexpiredBenches(loadedBenches);
  useBenchesRealtime();
  // The pill: only for a slow load of a new area, and only after the USER moved the map
  const isSlowLoad = useDelayedFlag(isLoadingArea, 400);

  return (
    <>
      {benches.map((bench) => (
        <Marker
          key={bench.id}
          position={[bench.lat, bench.lng]}
          icon={bench.id === selectedBenchId ? selectedBenchPinIcon : benchPinIcon}
          eventHandlers={{ click: () => nav.openBench(bench.id) }}
        />
      ))}
      <MapOverlay>
        <LoadingBenchesPill isLoading={isSlowLoad && !movedByApp} />
      </MapOverlay>
    </>
  );
}
