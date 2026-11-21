import { useQueryClient } from "@tanstack/react-query";
import { fetchNearest } from "../../../hooks/api/benchQueries";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { friendlyError } from "../../../lib/errors";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { useUserPosition } from "../../../stores/userLocationStore";

/**
 * The heart button: open the bench nearest to the user, even if it is far outside the visible map.
 * Its panel moves the map to it (see useFollowOpenBench).
 */
export function useGoToNearestBench() {
  const queryClient = useQueryClient();
  const nav = usePanelNavigation();
  const userPosition = useUserPosition();

  return async function goToNearestBench() {
    if (!userPosition) {
      toast.info(MESSAGES.noLocationAccess);
      return;
    }
    try {
      const nearest = await fetchNearest(queryClient, userPosition);
      if (!nearest) toast.info(MESSAGES.noBenchesYet);
      else nav.openBench(nearest.bench.id);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.findNearestFailed));
    }
  };
}
