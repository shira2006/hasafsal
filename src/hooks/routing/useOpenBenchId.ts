import { useParams } from "react-router";
import { isBenchId } from "../../lib/routes";

/**
 * The id of the bench whose panel (or update sheet) is open, or null. Straight from react-router: a layout route
 * (the map) sees the params of the child route that is open, so it needs no parsing of its own.
 */
export function useOpenBenchId(): string | null {
  const { benchId } = useParams();
  return isBenchId(benchId) ? benchId : null;
}
