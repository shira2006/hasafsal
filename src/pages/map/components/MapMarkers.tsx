import L from "leaflet";
import { useMemo, useState } from "react";
import { Button, Paper, Text } from "@mantine/core";
import { Marker, useMapEvents } from "react-leaflet";
import { HEART_PATH } from "../../../components/common/icons";
import { usePanel } from "../../../hooks/routing/usePanel";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { useUserPosition } from "../../../stores/userLocationStore";
import type { Bench, LatLng } from "../../../types";
import { useNewBenchPick } from "../add/hooks/useNewBenchPick";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";
import classes from "./MapMarkers.module.css";
import OverlayLayer from "./OverlayLayer";

// Bench pin: a pink heart (community and giving), its bottom tip points at the location.
// Leaflet icons are plain HTML strings, so we build them with the CSS-module class names.
const HEART_SVG = `<svg viewBox="0 0 32 30" width="34" height="32" aria-hidden="true"><path d="${HEART_PATH}"/></svg>`;

const heartIcon = (extraClasses: string[]) =>
  L.divIcon({
    className: "",
    html: `<div class="${[classes.pin, ...extraClasses].join(" ")}">${HEART_SVG}</div>`,
    iconSize: [34, 32],
    iconAnchor: [17, 30],
  });

const benchIcon = heartIcon([]);
const selectedBenchIcon = heartIcon([classes.selected]);
/** The pin of the bench being added (bobs gently) */
const newBenchIcon = heartIcon([classes.selected, classes.newBench]);
/** The user's blue dot */
const userIcon = L.divIcon({ className: "", html: `<div class="${classes.userDot}"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });

/** Everything drawn ON the map: the bench hearts, the user's dot, and (while adding) the new bench's pin. */
export default function MapMarkers({ benches }: { benches: Bench[] }) {
  const { benchId: openBenchId } = usePanel();
  const nav = usePanelNavigation();
  const userPosition = useUserPosition();

  return (
    <>
      {userPosition && <Marker position={userPosition} icon={userIcon} interactive={false} />}
      {benches.map((bench) => (
        <Marker
          key={bench.id}
          position={[bench.lat, bench.lng]}
          icon={bench.id === openBenchId ? selectedBenchIcon : benchIcon}
          eventHandlers={{ click: () => nav.openBench(bench.id) }}
        />
      ))}
      <NewBenchPin />
    </>
  );
}

/** The pin of the bench being added: only while the add screen is open. */
function NewBenchPin() {
  const isAddOpen = usePanel().kind === "add";
  const { point } = useNewBenchPoint();
  const { isPlacing } = useNewBenchPick();

  if (!isAddOpen || !point) return null;
  return isPlacing ? <PlacingPin start={point} /> : <Marker position={point} icon={newBenchIcon} zIndexOffset={1000} />;
}

/**
 * The pin while the user places it: drag it, or tap the map. Where it is RIGHT NOW is this component's own state, and
 * it lives only as long as placing does. The URL (and with it the address in the sheet) hears about it once, when the
 * user confirms: no write per drag.
 */
function PlacingPin({ start }: { start: LatLng }) {
  const { confirmPlacing } = useNewBenchPick();
  const [point, setPoint] = useState(start);

  useMapEvents({ click: (event) => setPoint([event.latlng.lat, event.latlng.lng]) });
  const handlers = useMemo(
    () => ({
      dragend: (event: L.LeafletEvent) => {
        const { lat, lng } = (event.target as L.Marker).getLatLng();
        setPoint([lat, lng]);
      },
    }),
    []
  );

  return (
    <>
      <Marker position={point} icon={newBenchIcon} draggable eventHandlers={handlers} zIndexOffset={1000} />
      <OverlayLayer>
        <Paper withBorder className={classes.placingBar} role="status">
          <Text fz="sm">גוררים את הלב, או מקישים על המפה, למקום המדויק</Text>
          <Button size="sm" onClick={() => confirmPlacing(point)}>
            אישור מיקום
          </Button>
        </Paper>
      </OverlayLayer>
    </>
  );
}
