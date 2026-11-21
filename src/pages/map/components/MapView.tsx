import { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { usePanel } from "../../../hooks/routing/usePanel";
import { useUrlMapView } from "../../../hooks/routing/useUrlMapView";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { useWatchUserLocation } from "../../../stores/userLocationStore";
import { useFocusPanel } from "../hooks/useFocusPanel";
import { useMapBenches } from "../hooks/useMapBenches";
import { useMapResize } from "../hooks/useMapResize";
import { useMapUrlSync } from "../hooks/useMapUrlSync";
import { usePinScale } from "../hooks/usePinScale";
import { useStartupView } from "../hooks/useStartupView";
import MapMarkers from "./MapMarkers";
import MapOverlays from "./MapOverlays";
import classes from "./MapView.module.css";

/** Where the map starts when nothing says otherwise (the user's position then moves it, see useStartupView) */
const STARTUP_ZOOM = 16;

/**
 * The Leaflet map. Where it starts comes from the URL (`?at=`, see lib/mapUrl.ts): a copied link, or the view carried
 * along when we come back from the About page. Otherwise the default place.
 */
export default function MapView() {
  // What the URL asked for when the map was built. Read once: after that the map is the one that moves, and
  // useMapUrlSync keeps the URL in step with it
  const { look } = useUrlMapView();
  const { benchId } = usePanel();
  const [start] = useState(() => ({ look, onBench: benchId !== null }));

  return (
    <MapContainer
      center={start.look?.center ?? DEFAULT_MAP_CENTER}
      zoom={start.look?.zoom ?? STARTUP_ZOOM}
      zoomControl={false}
      className={classes.map}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />
      <MapContents urlHasView={start.look !== null} openedOnBench={start.onBench} />
    </MapContainer>
  );
}

/**
 * Everything inside the map. It is a separate component because only what is INSIDE <MapContainer> can use `useMap()`.
 * The behaviours are hooks, one job each; what is drawn is two components: the markers on the map, and the controls over it.
 */
function MapContents({ urlHasView, openedOnBench }: { urlHasView: boolean; openedOnBench: boolean }) {
  useWatchUserLocation();
  // The map already shows where the user wants it (a view in the URL, or a shared link to one bench): the GPS does not move it
  useStartupView(urlHasView || openedOnBench);
  useFocusPanel(urlHasView);
  useMapUrlSync();
  useMapResize();
  usePinScale();
  const { benches, isLoadingBenches } = useMapBenches();

  return (
    <>
      <MapMarkers benches={benches} />
      <MapOverlays isLoadingBenches={isLoadingBenches} />
    </>
  );
}
