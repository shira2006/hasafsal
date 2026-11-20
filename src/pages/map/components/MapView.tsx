import { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { useLocation } from "react-router";
import { useOpenBenchId } from "../../../hooks/routing/useOpenBenchId";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { recallMapView } from "../../../lib/lastMapView";
import { mapViewInSearch, parseMapView } from "../../../lib/mapUrl";
import BenchMarkersLayer from "./BenchMarkersLayer";
import FollowSelectedBench from "./FollowSelectedBench";
import MapControls from "./MapControls";
import MapUrlSync from "./MapUrlSync";
import NewBenchLayer from "./NewBenchLayer";
import UserLocationLayer from "./UserLocationLayer";
import { PinScaler, RememberView, ResizeWatcher } from "./mapControllers";
import classes from "./MapView.module.css";

const DEFAULT_ZOOM = 16;

/**
 * The Leaflet map and its layers. Each layer owns its own data and reads the rest (the URL, the stores, the query
 * cache) itself, so this component has no props and no state of its own to pass around.
 */
export default function MapView() {
  const { search } = useLocation();
  const openBenchId = useOpenBenchId();

  // Where the map starts: the view in the URL (a copied link) first, then where the map was looking the last time it
  // was on screen (we come back from the About page, which has no view in its URL), otherwise the default.
  const [urlView] = useState(() => parseMapView(mapViewInSearch(search)));
  const [initialView] = useState(() => urlView ?? recallMapView());
  // The map already has its place (a view in the URL, a restored view, or a shared link to one bench):
  // then do not jump to the user's position.
  const [openedOnBench] = useState(() => openBenchId !== null);
  const mapHasItsPlace = openedOnBench || initialView !== null;

  return (
    <MapContainer
      center={initialView?.center ?? DEFAULT_MAP_CENTER}
      zoom={initialView?.zoom ?? DEFAULT_ZOOM}
      zoomControl={false}
      className={classes.map}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />

      <RememberView />
      <MapUrlSync />
      <ResizeWatcher />
      <PinScaler />
      <FollowSelectedBench urlHasView={urlView !== null} />

      <UserLocationLayer mapHasItsPlace={mapHasItsPlace} />
      <BenchMarkersLayer />
      <NewBenchLayer />
      <MapControls mapHasItsPlace={mapHasItsPlace} />
    </MapContainer>
  );
}
