import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { formatDistance } from "../../../lib/geo";
import { friendlyError } from "../../../lib/errors";
import { fetchNearestItem } from "../../../lib/items";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { benchKeys } from "../../../hooks/api/benchCache";
import type { Item, LatLng } from "../../../types";
import { useLatestRef } from "../../../hooks/common/useLatestRef";

/** On startup, if the nearest bench is farther than this, zoom out to show both me and it. */
const FAR_BENCH_METERS = 250;
/** The nearest bench is looked up again only after this long (the heart button and the startup check share it). */
const NEAREST_FRESH_MS = 60_000;

interface Options {
  userPosition: LatLng | null;
  /** Skip the startup zoom (the app was opened from a shared bench link, or the map restored its place). */
  skipStartupFit: boolean;
  /** Open this bench (its panel moves the map to it). */
  onShowBench: (bench: Item) => void;
  fitToPoints: (points: LatLng[]) => void;
}

/**
 * The nearest bench to the user:
 * - `goToNearestBench()` (heart button) opens it.
 * - On startup, if it is far from what the map shows, zooms out so both the user and it are visible.
 * The nearest bench is a cached query, so it is looked up once, and the bench is stored for its panel to open at once.
 */
export function useNearestBench({ userPosition, skipStartupFit, onShowBench, fitToPoints }: Options) {
  const queryClient = useQueryClient();
  const fitToPointsRef = useLatestRef(fitToPoints);

  const findNearest = useCallback(
    async (position: LatLng) => {
      const nearest = await queryClient.fetchQuery({
        queryKey: benchKeys.nearest(position),
        queryFn: () => fetchNearestItem(position[0], position[1]),
        staleTime: NEAREST_FRESH_MS,
      });
      if (nearest) queryClient.setQueryData(benchKeys.detail(nearest.item.id), nearest.item);
      return nearest;
    },
    [queryClient]
  );

  async function goToNearestBench() {
    if (!userPosition) {
      toast.info(MESSAGES.noLocationAccess);
      return;
    }
    try {
      const nearest = await findNearest(userPosition);
      if (!nearest) {
        toast.info(MESSAGES.noBenchesYet);
        return;
      }
      onShowBench(nearest.item);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.findNearestFailed));
    }
  }

  // Once, on the first GPS fix
  const didStartupCheckRef = useRef(false);
  useEffect(() => {
    if (!userPosition || skipStartupFit || didStartupCheckRef.current) return;
    didStartupCheckRef.current = true;
    findNearest(userPosition)
      .then((nearest) => {
        if (!nearest || nearest.meters <= FAR_BENCH_METERS) return;
        fitToPointsRef.current([userPosition, [nearest.item.lat, nearest.item.lng]]);
        toast.info(MESSAGES.nearestBenchAt(formatDistance(nearest.meters)));
      })
      .catch(() => {
        /* background check: if it fails, just stay on the user's position */
      });
  }, [userPosition, skipStartupFit, findNearest, fitToPointsRef]);

  return { goToNearestBench };
}
