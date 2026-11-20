import { useEffect, useState } from "react";
import { reverseGeocode } from "../../lib/geocode";
import type { Item } from "../../types";

// Addresses already looked up for old benches saved without one, so we do not ask the service again and again.
// undefined = not looked up yet; null = looked up, no address found.
const lookedUpAddresses = new Map<string, string | null>();

/**
 * The bench's address: the one saved with it, or (for old benches without one) a cached reverse lookup.
 */
export function useBenchAddress(bench: Item) {
  const [lookedUpAddress, setLookedUpAddress] = useState<string | null | undefined>(lookedUpAddresses.get(bench.id));

  useEffect(() => {
    if (bench.address || lookedUpAddresses.has(bench.id)) {
      setLookedUpAddress(lookedUpAddresses.get(bench.id));
      return;
    }
    setLookedUpAddress(undefined);
    const abort = new AbortController();
    reverseGeocode(bench.lat, bench.lng, abort.signal)
      .then((address) => {
        lookedUpAddresses.set(bench.id, address);
        setLookedUpAddress(address);
      })
      .catch(() => {
        /* no address: the card says it is unavailable */
      });
    return () => abort.abort();
  }, [bench.id, bench.address, bench.lat, bench.lng]);

  const address = bench.address ?? lookedUpAddress ?? null;
  return { address, isLoading: !address && lookedUpAddress === undefined };
}
