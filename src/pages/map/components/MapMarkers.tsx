import type { MapMouseEvent } from "maplibre-gl";
import { useEffect, useState } from "react";
import { Button, Text } from "@mantine/core";
import CategoryIcon from "../../../components/common/CategoryIcon";
import { PlusIcon } from "../../../components/common/icons";
import { usePanel } from "../../../hooks/routing/usePanel";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { categoryColor, mainCategory } from "../../../lib/categories";
import { distanceMeters } from "../../../lib/geo";
import { markAppMove, toLngLat } from "../../../lib/mapCommands";
import { noticeText } from "../../../lib/noticeText";
import { type Pin, categoryRing } from "../../../lib/pins";
import { useBoardFilter } from "../../../stores/boardFilterStore";
import { useMap } from "../../../stores/mapStore";
import { useOrigin, useUserPosition } from "../../../stores/userLocationStore";
import type { Bench, LatLng } from "../../../types";
import { useNewBenchPick } from "../add/hooks/useNewBenchPick";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";
import classes from "./MapMarkers.module.css";
import MapPin from "./MapPin";

/** Everything drawn ON the map: the benches, groups of benches, the user's dot, and the pin of a bench being added. */
export default function MapMarkers({ pins }: { pins: Pin[] }) {
  const map = useMap();
  const { benchId: openBenchId } = usePanel();
  const userPosition = useUserPosition();
  const openGroup = (pin: Extract<Pin, { kind: "group" }>) => {
    markAppMove(map);
    map.easeTo({ center: toLngLat(pin.point), zoom: pin.opensAtZoom + 0.3, duration: 500 });
  };

  return (
    <>
      {userPosition && (
        <MapPin point={userPosition} anchor="center">
          <div className={classes.userDot} role="img" aria-label="המיקום שלך" />
        </MapPin>
      )}
      {pins.map((pin) =>
        pin.kind === "group" ? (
          <MapPin key={`group-${pin.id}`} point={pin.point} anchor="center">
            <button type="button" className={classes.group} style={{ background: categoryRing(pin.categories) }} onClick={() => openGroup(pin)} aria-label={`${pin.count} מודעות כאן, להתקרב`}>
              <span>{pin.count}</span>
            </button>
          </MapPin>
        ) : (
          <MapPin key={pin.bench.id} point={[pin.bench.lat, pin.bench.lng]} offset={pin.offset} isOnTop={pin.bench.id === openBenchId}>
            <BenchPin bench={pin.bench} isOpen={pin.bench.id === openBenchId} />
          </MapPin>
        )
      )}
      <NewBenchPin />
    </>
  );
}

/**
 * A round pin in the color of its category. How much it shows depends on the zoom (`data-level` on the map, see
 * usePinLevel): a small icon from far, a bigger one in the middle, and from close the photo and the name.
 */
function BenchPin({ bench, isOpen }: { bench: Bench; isOpen: boolean }) {
  const nav = usePanelNavigation();
  const origin = useOrigin();
  const maxMeters = useBoardFilter((filter) => filter.maxMeters);
  const category = mainCategory(bench);
  const { title } = noticeText(bench);
  // Outside the chosen distance: still there, only quieter
  const isOutside = origin !== null && distanceMeters(origin, [bench.lat, bench.lng]) > maxMeters;

  return (
    <button
      type="button"
      className={classes.pin}
      style={{ color: categoryColor(category) }}
      data-open={isOpen || undefined}
      data-outside={isOutside || undefined}
      onClick={() => nav.openBench(bench.id)}
      aria-label={title}
    >
      <span className={classes.head}>
        <CategoryIcon category={category} />
        {bench.photo_url && <img className={classes.photo} src={bench.photo_url} alt="" loading="lazy" />}
      </span>
      <span className={classes.name}>{title}</span>
    </button>
  );
}

/** The pin of the bench being added: only while the add screen is open. */
function NewBenchPin() {
  const map = useMap();
  const isAddOpen = usePanel().kind === "add";
  const { point } = useNewBenchPoint();
  const { isPlacing } = useNewBenchPick();

  if (!isAddOpen) return null;
  if (isPlacing) return <PlacingPin start={point ?? [map.getCenter().lat, map.getCenter().lng]} />;
  return point ? (
    <MapPin point={point} isOnTop>
      <NewPinDrawing />
    </MapPin>
  ) : null;
}

const NewPinDrawing = () => (
  <span className={`${classes.pin} ${classes.newPin}`}>
    <span className={classes.head}>
      <PlusIcon size={24} />
    </span>
  </span>
);

/**
 * The pin while the user places it: drag it, or tap the map. Where it is RIGHT NOW is this component's own state. The
 * URL (and with it the address in the sheet) hears about it once, when the user confirms: no write per drag.
 */
function PlacingPin({ start }: { start: LatLng }) {
  const map = useMap();
  const { confirmPlacing } = useNewBenchPick();
  const [point, setPoint] = useState(start);

  useEffect(() => {
    const onClick = (event: MapMouseEvent) => setPoint([event.lngLat.lat, event.lngLat.lng]);
    map.on("click", onClick);
    return () => {
      map.off("click", onClick);
    };
  }, [map]);

  return (
    <>
      <MapPin point={point} onDragEnd={setPoint} isOnTop>
        <NewPinDrawing />
      </MapPin>
      <div className={classes.placingBar} role="status">
        <Text fz="sm">גוררים את הסיכה, או מקישים על המפה</Text>
        <Button size="sm" onClick={() => confirmPlacing(point)}>
          כאן
        </Button>
      </div>
    </>
  );
}
