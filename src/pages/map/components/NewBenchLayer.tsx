import type L from "leaflet";
import { useEffect, useMemo } from "react";
import { Marker, useMap, useMapEvents } from "react-leaflet";
import { useMatch } from "react-router";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";
import { focusOnPoint } from "../../../lib/mapCommands";
import { ROUTES } from "../../../lib/routes";
import { useNewBenchStore } from "../../../stores/newBenchStore";
import MapOverlay from "./MapOverlay";
import { PlacingBar } from "./MapOverlays";
import { newBenchPinIcon } from "./mapIcons";

/** The pin of the bench being added: only while the add screen is open. */
export default function NewBenchLayer() {
  return useMatch(ROUTES.add) ? <NewBenchPin /> : null;
}

function NewBenchPin() {
  const map = useMap();
  const { point, pick } = useNewBenchPoint();
  const isPlacing = useNewBenchStore((state) => state.isPlacing);
  const pickOnMap = useNewBenchStore((state) => state.pickOnMap);
  const setPlacing = useNewBenchStore((state) => state.setPlacing);
  const pointRef = useLatestRef(point);

  // Bring the spot into view when the sheet opens, when a searched address is chosen, and when the user goes back to
  // "current location". Not while the user drags or taps (a pick on the map): the map must not jump under their finger.
  const focusKey = pick?.kind === "map" ? null : (pick?.point ?? "current");
  const hasPoint = point !== null;
  useEffect(() => {
    if (focusKey !== null && hasPoint && pointRef.current) focusOnPoint(map, pointRef.current);
  }, [map, focusKey, hasPoint, pointRef]);

  // While placing, tapping the map also moves the heart there
  useMapEvents({
    click: (event) => {
      if (isPlacing) pickOnMap([event.latlng.lat, event.latlng.lng]);
    },
  });

  const handlers = useMemo(
    () => ({
      dragend: (event: L.LeafletEvent) => {
        const { lat, lng } = (event.target as L.Marker).getLatLng();
        pickOnMap([lat, lng]);
      },
    }),
    [pickOnMap]
  );

  return (
    <>
      {point && <Marker position={point} icon={newBenchPinIcon} draggable={isPlacing} eventHandlers={handlers} zIndexOffset={1000} />}
      {isPlacing && (
        <MapOverlay>
          <PlacingBar onConfirm={() => setPlacing(false)} />
        </MapOverlay>
      )}
    </>
  );
}
