import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LatLng } from "../../../../types";
import { useStablePosition } from "./useStablePosition";

const START: LatLng = [32.0853, 34.7818];
/** About 5 meters north of START */
const JITTER: LatLng = [32.08534, 34.7818];
/** About 55 meters north of START */
const MOVED: LatLng = [32.0858, 34.7818];

describe("useStablePosition", () => {
  it("is null until there is a position, then takes the first one", () => {
    const { result, rerender } = renderHook(({ position }) => useStablePosition(position, 15), {
      initialProps: { position: null as LatLng | null },
    });
    expect(result.current).toBeNull();

    rerender({ position: START });
    expect(result.current).toBe(START);
  });

  it("ignores small GPS jitter, so nothing downstream reacts to it", () => {
    const { result, rerender } = renderHook(({ position }) => useStablePosition(position, 15), { initialProps: { position: START } });

    rerender({ position: JITTER });
    expect(result.current).toBe(START);
  });

  it("follows once you moved more than the threshold", () => {
    const { result, rerender } = renderHook(({ position }) => useStablePosition(position, 15), { initialProps: { position: START } });

    rerender({ position: MOVED });
    expect(result.current).toBe(MOVED);
  });
});
