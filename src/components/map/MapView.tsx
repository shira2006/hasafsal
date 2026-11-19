import { useCallback, useMemo, useRef } from "react";
import type L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import type { Bounds, Item, LatLng } from "../../types";
import type { FitRequest, FocusRequest } from "../../hooks/useMapCamera";
import { benchPinIcon, newBenchPinIcon, selectedBenchPinIcon, userPositionIcon } from "./mapIcons";
import {
  BoundsReporter,
  FitController,
  FocusController,
  PinScaler,
  RecenterController,
  ResizeWatcher,
  TapToPlace,
} from "./mapControllers";
import classes from "./MapView.module.css";

/** Tel Aviv, until we know where the user is */
const DEFAULT_CENTER: LatLng = [32.0853, 34.7818];
/** How long an "app moved the map" mark waits for the move to happen before it is cleared */
const APP_MOVE_MARK_MS = 1000;

interface Props {
  benches: Item[];
  selectedBenchId: string | null;
  userPosition: LatLng | null;
  /** Location of the bench being added (null when not adding) */
  newBenchLocation: LatLng | null;
  /** The user is placing the new bench: its heart can be dragged, and tapping the map moves it */
  isPlacingNewBench: boolean;
  focusRequest: FocusRequest | null;
  fitRequest: FitRequest | null;
  recenterRequestId: number;
  /** Opened from a bench link: do not jump to the first GPS position */
  skipFirstCenter: boolean;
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
  focusRequest,
  fitRequest,
  recenterRequestId,
  skipFirstCenter,
  onNewBenchMoved,
  onBenchClick,
  onBoundsChange,
}: Props) {
  // Mark moves the app starts, so the `moveend` that follows knows it was not a user drag or zoom.
  // (If no move happens after all, the mark clears itself.)
  const appMoveFlagRef = useRef(false);
  const appMoveTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const markAppMove = useCallback(() => {
    appMoveFlagRef.current = true;
    clearTimeout(appMoveTimerRef.current);
    appMoveTimerRef.current = setTimeout(() => {
      appMoveFlagRef.current = false;
    }, APP_MOVE_MARK_MS);
  }, []);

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
    <MapContainer center={DEFAULT_CENTER} zoom={16} zoomControl={false} className={classes.map}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="© OpenStreetMap" />

      <BoundsReporter onBoundsChange={onBoundsChange} appMoveFlagRef={appMoveFlagRef} />
      <ResizeWatcher markAppMove={markAppMove} />
      <PinScaler />
      <TapToPlace isActive={isPlacingNewBench && newBenchLocation !== null} onPlace={onNewBenchMoved} />
      <FocusController focusRequest={focusRequest} markAppMove={markAppMove} />
      <FitController fitRequest={fitRequest} markAppMove={markAppMove} />
      <RecenterController
        userPosition={userPosition}
        recenterRequestId={recenterRequestId}
        skipFirstCenter={skipFirstCenter}
        markAppMove={markAppMove}
      />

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
