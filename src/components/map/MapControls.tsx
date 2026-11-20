import { useMap } from "react-leaflet";
import { useNearestBench } from "../../hooks/bench/useNearestBench";
import { useActiveRoute } from "../../hooks/routing/useActiveRoute";
import { usePanelNavigation } from "../../hooks/routing/usePanelNavigation";
import { MESSAGES } from "../../lib/messages";
import { centerOnPoint, fitToPoints } from "../../lib/mapCommands";
import { toast } from "../../lib/toast";
import { useUserPosition } from "../../stores/userLocationStore";
import FloatingMenu from "./FloatingMenu";
import MapOverlay from "./MapOverlay";

/** The floating buttons over the map: add, nearest bench, my location. */
export default function MapControls({ mapHasItsPlace }: { mapHasItsPlace: boolean }) {
  const map = useMap();
  const route = useActiveRoute();
  const nav = usePanelNavigation();
  const userPosition = useUserPosition();

  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: mapHasItsPlace,
    onShowBench: (bench) => nav.openBench(bench.id),
    fitToPoints: (points) => fitToPoints(map, points),
  });

  return (
    <MapOverlay>
      <FloatingMenu
        showAddButton={route.type !== "add"}
        onAdd={nav.openAdd}
        onNearestBench={goToNearestBench}
        onRecenter={() => (userPosition ? centerOnPoint(map, userPosition) : toast.info(MESSAGES.lookingForLocation))}
      />
    </MapOverlay>
  );
}
