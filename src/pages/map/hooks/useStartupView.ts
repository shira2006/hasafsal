import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { fetchNearest } from "../../../hooks/api/benchQueries";
import { formatDistance } from "../../../lib/geo";
import { centerOnPoint, fitToPoints } from "../../../lib/mapCommands";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { useUserPosition } from "../../../stores/userLocationStore";

/** If the nearest bench is farther than this, zoom out to show both me and it. */
const FAR_BENCH_METERS = 250;

/**
 * Where the map starts, when nothing in the address already says. Once, on the first GPS fix: center on the user, and if
 * the nearest bench is far, zoom out so both are visible. Use it inside <MapContainer>.
 * `mapHasItsPlace`: the map already shows where the user wants it (a view in the URL, or a link to one bench), so
 * the GPS does not move it.
 */
export function useStartupView(mapHasItsPlace: boolean) {
  const map = useMap();
  const queryClient = useQueryClient();
  const userPosition = useUserPosition();
  const didStartRef = useRef(false);

  useEffect(() => {
    if (!userPosition || didStartRef.current) return;
    didStartRef.current = true;
    if (mapHasItsPlace) return;

    centerOnPoint(map, userPosition);
    fetchNearest(queryClient, userPosition)
      .then((nearest) => {
        if (!nearest || nearest.meters <= FAR_BENCH_METERS) return;
        fitToPoints(map, [userPosition, [nearest.bench.lat, nearest.bench.lng]]);
        toast.info(MESSAGES.nearestBenchAt(formatDistance(nearest.meters)));
      })
      .catch(() => {
        /* background check: if it fails, just stay on the user's position */
      });
  }, [map, queryClient, userPosition, mapHasItsPlace]);
}
