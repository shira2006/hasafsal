import L from "leaflet";
import { useMemo } from "react";
import { Marker, useMapEvents } from "react-leaflet";
import { useMatch } from "react-router";
import { HEART_PATH } from "../../../components/common/icons";
import { useOpenBenchId } from "../../../hooks/routing/useOpenBenchId";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { ROUTES } from "../../../lib/routes";
import { useNewBenchStore } from "../../../stores/newBenchStore";
import { useUserPosition } from "../../../stores/userLocationStore";
import type { Item } from "../../../types";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";
import classes from "./MapMarkers.module.css";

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
export default function MapMarkers({ benches }: { benches: Item[] }) {
  const openBenchId = useOpenBenchId();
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

/** The pin of the bench being added: only while the add screen is open. While placing it can be dragged or the map tapped. */
function NewBenchPin() {
  const isAddOpen = useMatch(ROUTES.add) !== null;
  const { point } = useNewBenchPoint();
  const isPlacing = useNewBenchStore((state) => state.isPlacing);
  const pickOnMap = useNewBenchStore((state) => state.pickOnMap);

  // While placing, tapping the map also moves the heart there
  useMapEvents({
    click: (event) => {
      if (isAddOpen && isPlacing) pickOnMap([event.latlng.lat, event.latlng.lng]);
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

  if (!isAddOpen || !point) return null;
  return <Marker position={point} icon={newBenchIcon} draggable={isPlacing} eventHandlers={handlers} zIndexOffset={1000} />;
}
