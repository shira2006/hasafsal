import { useQueryClient } from "@tanstack/react-query";
import { friendlyError } from "../../../../lib/errors";
import { createItem } from "../../../../lib/items";
import { MESSAGES } from "../../../../lib/messages";
import { toast } from "../../../../lib/toast";
import { addBenchToCache } from "../../../../hooks/api/benchCache";
import type { BenchDraft, Item } from "../../../../types";
import type { NewBenchSpot } from "./useNewBenchSpot";

/** Saves the new bench at `spot`. `onPublished` runs once it is saved (close the sheet, ask to share...). */
export function usePublishBench(spot: NewBenchSpot, onPublished: (bench: Item) => void) {
  const queryClient = useQueryClient();

  return async function publish(draft: BenchDraft) {
    if (!spot.point) return;
    let bench: Item;
    try {
      // Save the address only if it was really found (not the generic "current location" text)
      bench = await createItem({ ...draft, address: spot.address, lat: spot.point[0], lng: spot.point[1] });
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.publishFailed));
      return;
    }
    // Saved. (Outside the try: a problem below must not be reported as "publishing failed".)
    addBenchToCache(queryClient, bench); // its heart shows on the map at once
    onPublished(bench);
  };
}
