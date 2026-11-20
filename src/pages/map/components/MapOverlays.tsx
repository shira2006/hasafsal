import L from "leaflet";
import { useEffect, useRef } from "react";
import { Button, ActionIcon, Paper, Stack, Text } from "@mantine/core";
import { useMap } from "react-leaflet";
import { useMatch } from "react-router";
import BenchLoader from "../../../components/common/BenchLoader";
import { HeartIcon, LocateIcon, PlusIcon } from "../../../components/common/icons";
import { useMinimumVisibleTime } from "../../../hooks/common/useMinimumVisibleTime";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { centerOnPoint, fitToPoints } from "../../../lib/mapCommands";
import { MESSAGES } from "../../../lib/messages";
import { ROUTES } from "../../../lib/routes";
import { toast } from "../../../lib/toast";
import { useNewBenchStore } from "../../../stores/newBenchStore";
import { useUserPosition } from "../../../stores/userLocationStore";
import { useNearestBench } from "../hooks/useNearestBench";
import classes from "./MapOverlays.module.css";

/** Once shown, the loading pill stays until its drawing animation has finished. */
const PILL_MIN_VISIBLE_MS = 2000;

interface Props {
  /** A new area of benches is slowly loading (the pill) */
  isLoadingBenches: boolean;
  /** The map already shows where the user wants it: the startup "zoom out to the nearest bench" is skipped */
  mapHasItsPlace: boolean;
}

/**
 * Everything drawn OVER the map: the "loading benches" pill, the bar for placing the new pin, and the floating buttons
 * (add a bench, the nearest bench, my location).
 * One wrapper stops taps on all of them from also reaching the map under them (dragging it, or placing the new pin);
 * `display: contents` means it adds no box, so the children position themselves against the map.
 */
export default function MapOverlays({ isLoadingBenches, mapHasItsPlace }: Props) {
  const map = useMap();
  const nav = usePanelNavigation();
  const isAddOpen = useMatch(ROUTES.add) !== null;
  const userPosition = useUserPosition();
  const isPlacing = useNewBenchStore((state) => state.isPlacing);
  const setPlacing = useNewBenchStore((state) => state.setPlacing);

  const { goToNearestBench } = useNearestBench({
    userPosition,
    skipStartupFit: mapHasItsPlace,
    onShowBench: (bench) => nav.openBench(bench.id),
    fitToPoints: (points) => fitToPoints(map, points),
  });

  // The pill keeps itself on screen long enough for the bench drawing to finish
  const isPillVisible = useMinimumVisibleTime(isLoadingBenches, PILL_MIN_VISIBLE_MS);

  const wrapperRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!wrapperRef.current) return;
    L.DomEvent.disableClickPropagation(wrapperRef.current);
    L.DomEvent.disableScrollPropagation(wrapperRef.current);
  }, []);

  return (
    <div ref={wrapperRef} style={{ display: "contents" }}>
      {isPillVisible && (
        <Paper withBorder className={classes.loadingPill}>
          <BenchLoader size={26} once label="טוענים ספסלים..." showLabel />
        </Paper>
      )}

      {isPlacing && (
        <Paper withBorder className={classes.placingBar} role="status">
          <Text fz="sm">גוררים את הלב, או מקישים על המפה, למקום המדויק</Text>
          <Button size="sm" onClick={() => setPlacing(false)}>
            אישור מיקום
          </Button>
        </Paper>
      )}

      <Stack className={classes.menu} gap={12} align="flex-end">
        {!isAddOpen && (
          <ActionIcon
            variant="filled"
            color="peach"
            size={50}
            radius="50%"
            c="ink"
            onClick={nav.openAdd}
            aria-label="הוספת ספסל במיקום שלי"
            title="הוספת ספסל כאן"
          >
            <PlusIcon />
          </ActionIcon>
        )}
        <ActionIcon color="pink" size={50} radius="50%" onClick={goToNearestBench} aria-label="הספסל הקרוב אליי" title="הספסל הקרוב אליי">
          <HeartIcon size={24} />
        </ActionIcon>
        <ActionIcon
          size={50}
          radius="50%"
          onClick={() => (userPosition ? centerOnPoint(map, userPosition) : toast.info(MESSAGES.lookingForLocation))}
          aria-label="המיקום שלי"
          title="המיקום שלי"
        >
          <LocateIcon />
        </ActionIcon>
      </Stack>
    </div>
  );
}
