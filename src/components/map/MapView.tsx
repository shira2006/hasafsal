import { useMemo } from "react";
import type L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import type { Item, LatLng } from "../../types";
import type { MapViewport } from "../../hooks/map/useMapViewport";
import { useUserPosition } from "../../stores/userLocationStore";
import { benchPinIcon, newBenchPinIcon, selectedBenchPinIcon, userPositionIcon } from "./mapIcons";
import { MoveReporter, PinScaler, ResizeWatcher, TapToPlace } from "./mapControllers";
import classes from "./MapView.module.css";

/** Tel Aviv, until we know where the user is */
const DEFAULT_CENTER: LatLng = [32.0853, 34.7818];
const DEFAULT_ZOOM = 16;

interface Props {
  benches: Item[];
  selectedBenchId: string | null;
  /** Location of the bench being added (null when not adding) */
  newBenchLocation: LatLng | null;
  /** The user is placing the new bench: its heart can be dragged, and tapping the map moves it */
  isPlacingNewBench: boolean;
  /** The map's viewport (see useMapViewport): the map attaches itself to it and reports its bounds to it */
  viewport: MapViewport;
  onNewBenchMoved: (point: LatLng) => void;
  onBenchClick: (benchId: string) => void;
}

/** The Leaflet map: OpenStreetMap tiles, bench hearts, the user's dot and the new-bench pin. */
export default function MapView({
  benches,
  selectedBenchId,
  newBenchLocation,
  isPlacingNewBench,
  viewport,
  onNewBenchMoved,
  onBenchClick,
}: Props) {
  const userPosition = useUserPosition();
  const newBenchPinHandlers = useMemo(
    () => ({
      dragend: (event: L.LeafletEvent) => {
        const { lat, lng } = (event.target as L.Marker).getLatLng();
        onNewBenchMoved([lat, lng]);
      },
    }),
    [onNewBenchMoved]
  );

  return (
    <MapContainer
      ref={viewport.attachMap}
      center={viewport.initialView?.center ?? DEFAULT_CENTER}
      zoom={viewport.initialView?.zoom ?? DEFAULT_ZOOM}
      zoomControl={false}
      className={classes.map}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />

      <MoveReporter onMove={viewport.reportMove} />
      <ResizeWatcher markAppMove={viewport.markAppMove} />
      <PinScaler />
      <TapToPlace isActive={isPlacingNewBench && newBenchLocation !== null} onPlace={onNewBenchMoved} />

      {userPosition && <Marker position={userPosition} icon={userPositionIcon} interactive={false} />}
      {benches.map((bench) => (
        <Marker
          key={bench.id}
          position={[bench.lat, bench.lng]}
          icon={bench.id === selectedBenchId ? selectedBenchPinIcon : benchPinIcon}
          eventHandlers={{ click: () => onBenchClick(bench.id) }}
        />
      ))}
      {newBenchLocation && (
        <Marker
          position={newBenchLocation}
          icon={newBenchPinIcon}
          draggable={isPlacingNewBench}
          eventHandlers={newBenchPinHandlers}
          zIndexOffset={1000}
        />
      )}
    </MapContainer>
  );
}
