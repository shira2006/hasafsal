import { useMemo } from "react";
import type L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import type { Bounds, Item, LatLng } from "../../types";
import type { MapCamera } from "../../hooks/useMapCamera";
import { benchPinIcon, newBenchPinIcon, selectedBenchPinIcon, userPositionIcon } from "./mapIcons";
import { BoundsReporter, PinScaler, ResizeWatcher, TapToPlace } from "./mapControllers";
import classes from "./MapView.module.css";

/** Tel Aviv, until we know where the user is */
const DEFAULT_CENTER: LatLng = [32.0853, 34.7818];

interface Props {
  benches: Item[];
  selectedBenchId: string | null;
  userPosition: LatLng | null;
  /** Location of the bench being added (null when not adding) */
  newBenchLocation: LatLng | null;
  /** The user is placing the new bench: its heart can be dragged, and tapping the map moves it */
  isPlacingNewBench: boolean;
  /** Commands that move the map (see useMapCamera); the map attaches itself to it */
  camera: MapCamera;
  onNewBenchMoved: (point: LatLng) => void;
  onBenchClick: (benchId: string) => void;
  /** `movedByApp` = true when the app moved the map (heart tap, recenter, resize), not the user */
  onBoundsChange: (bounds: Bounds, movedByApp: boolean) => void;
}

/** The Leaflet map: OpenStreetMap tiles, bench hearts, the user's dot and the new-bench pin. */
export default function MapView({
  benches,
  selectedBenchId,
  userPosition,
  newBenchLocation,
  isPlacingNewBench,
  camera,
  onNewBenchMoved,
  onBenchClick,
  onBoundsChange,
}: Props) {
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
    <MapContainer ref={camera.attachMap} center={DEFAULT_CENTER} zoom={16} zoomControl={false} className={classes.map}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />

      <BoundsReporter onBoundsChange={onBoundsChange} consumeAppMoveFlag={camera.consumeAppMoveFlag} />
      <ResizeWatcher markAppMove={camera.markAppMove} />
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
