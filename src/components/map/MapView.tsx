import { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { useActiveRoute } from "../../hooks/routing/useActiveRoute";
import { DEFAULT_MAP_CENTER } from "../../lib/geo";
import { recallMapView } from "../../lib/lastMapView";
import { selectedBenchIdOf } from "../../lib/routes";
import BenchMarkersLayer from "./BenchMarkersLayer";
import FollowSelectedBench from "./FollowSelectedBench";
import MapControls from "./MapControls";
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
  const route = useActiveRoute();
  // Where the map was looking the last time it was on screen (null the first time)
  const [initialView] = useState(recallMapView);
  // The map already has its place: we were opened straight on a bench (a shared link), or we are coming back from
  // another page and the map restored where it was looking. Then do not jump to the user's position.
  const [openedOnBench] = useState(() => selectedBenchIdOf(route) !== null);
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
      <ResizeWatcher />
      <PinScaler />
      <FollowSelectedBench />

      <UserLocationLayer mapHasItsPlace={mapHasItsPlace} />
      <BenchMarkersLayer />
      <NewBenchLayer />
      <MapControls mapHasItsPlace={mapHasItsPlace} />
    </MapContainer>
  );
}
