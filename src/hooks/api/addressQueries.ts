import { useQuery } from "@tanstack/react-query";
import { reverseGeocode } from "../../lib/geocode";
import type { LatLng } from "../../types";

/** About 1 meter: positions closer than this share one cached address. */
const DECIMALS = 5;
const round = (value: number) => Number(value.toFixed(DECIMALS));

interface Options {
  /** The position is a rough GPS fix: leave out the house number (it could belong to another building) */
  approximate?: boolean;
}

/**
 * The street address of a point (for example "דיזנגוף 50, תל אביב"): `string`, `null` if none was found, undefined while
 * looking. Pass null to not look. An address never changes, so it is cached for the whole session; the public geocoder
 * is asked once per place, and one retry is made after 2 seconds if it fails.
 */
export function useAddressQuery(point: LatLng | null, { approximate = false }: Options = {}) {
  return useQuery({
    queryKey: ["address", point ? [round(point[0]), round(point[1])] : null, approximate],
    queryFn: ({ signal }) => reverseGeocode((point as LatLng)[0], (point as LatLng)[1], signal, { approximate }),
    enabled: point !== null,
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
    retryDelay: 2000,
  });
}
