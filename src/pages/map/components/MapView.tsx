import { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { useLocation } from "react-router";
import { useOpenBenchId } from "../../../hooks/routing/useOpenBenchId";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { mapViewInSearch, parseMapView } from "../../../lib/mapUrl";
import { useWatchUserLocation } from "../../../stores/userLocationStore";
import { useCenterOnFirstFix } from "../hooks/useCenterOnFirstFix";
import { useFocusNewBench } from "../hooks/useFocusNewBench";
import { useFollowOpenBench } from "../hooks/useFollowOpenBench";
import { useMapBenches } from "../hooks/useMapBenches";
import { useMapResize } from "../hooks/useMapResize";
import { useMapUrlSync } from "../hooks/useMapUrlSync";
import { usePinScale } from "../hooks/usePinScale";
import MapMarkers from "./MapMarkers";
import MapOverlays from "./MapOverlays";
import classes from "./MapView.module.css";

const DEFAULT_ZOOM = 16;

/**
 * The Leaflet map. Where it starts comes from the URL (`?at=`, see lib/mapUrl.ts): a copied link, or the view carried
 * along when we come back from the About page. Otherwise the default place.
 */
export default function MapView() {
  const { search } = useLocation();
  const openBenchId = useOpenBenchId();

  // Read once: after that the map is the one that moves, and useMapUrlSync keeps the URL in step with it
  const [urlView] = useState(() => parseMapView(mapViewInSearch(search)));
  // The map already has its place (a view in the URL, or a shared link to one bench): do not jump to the user's position
  const [openedOnBench] = useState(() => openBenchId !== null);
  const mapHasItsPlace = openedOnBench || urlView !== null;

  return (
    <MapContainer
      center={urlView?.center ?? DEFAULT_MAP_CENTER}
      zoom={urlView?.zoom ?? DEFAULT_ZOOM}
      zoomControl={false}
      className={classes.map}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />
      <MapContents mapHasItsPlace={mapHasItsPlace} urlHasView={urlView !== null} />
    </MapContainer>
  );
}

/**
 * Everything inside the map. It is a separate component because only what is INSIDE <MapContainer> can use `useMap()`.
 * The behaviours are hooks, one job each; what is drawn is two components: the markers on the map, and the controls over it.
 */
function MapContents({ mapHasItsPlace, urlHasView }: { mapHasItsPlace: boolean; urlHasView: boolean }) {
  useWatchUserLocation();
  useCenterOnFirstFix(mapHasItsPlace);
  useFollowOpenBench(urlHasView);
  useFocusNewBench();
  useMapUrlSync();
  useMapResize();
  usePinScale();
  const { benches, isLoadingBenches } = useMapBenches();

  return (
    <>
      <MapMarkers benches={benches} />
      <MapOverlays isLoadingBenches={isLoadingBenches} mapHasItsPlace={mapHasItsPlace} />
    </>
  );
}
