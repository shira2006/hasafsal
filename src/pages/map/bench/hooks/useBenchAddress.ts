import { useAddressQuery } from "../../../../hooks/api/addressQueries";
import type { Bench } from "../../../../types";

/**
 * The bench's address: the one saved with it, or (for old benches saved without one) looked up from its position.
 * The lookup is cached, so the geocoder is asked once per place.
 */
export function useBenchAddress(bench: Bench) {
  const lookup = useAddressQuery(bench.address ? null : [bench.lat, bench.lng]);

  const address = bench.address ?? lookup.data ?? null;
  return { address, isLoading: !address && lookup.isPending && !lookup.isError };
}
