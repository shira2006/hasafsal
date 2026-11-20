import { act, renderHook } from "@testing-library/react";
import type L from "leaflet";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetMapView, recallMapView, rememberMapView } from "../../lib/lastMapView";
import type { Bounds, MapMove } from "../../types";
import { useMapViewport } from "./useMapViewport";

/** Only what the commands under test use. */
const fakeMap = () => ({ setView: vi.fn() }) as unknown as L.Map & { setView: ReturnType<typeof vi.fn> };

const BOUNDS: Bounds = { south: 0, north: 2, west: 0, east: 4 };
const MOVE: MapMove = { bounds: BOUNDS, center: [1, 2], zoom: 16 };

describe("useMapViewport", () => {
  beforeEach(forgetMapView);

  it("has no bounds until the map reports them, then exposes bounds and their center", () => {
    const { result } = renderHook(() => useMapViewport());
    expect(result.current.bounds).toBeNull();
    expect(result.current.center).toBeNull();

    act(() => result.current.reportMove(MOVE));
    expect(result.current.bounds).toBe(BOUNDS);
    expect(result.current.center).toEqual([1, 2]);
  });

  it("a command sent before the map exists waits, and runs when the map is attached", () => {
    const { result } = renderHook(() => useMapViewport());
    const map = fakeMap();

    act(() => result.current.centerOn([32, 34]));
    expect(map.setView).not.toHaveBeenCalled();

    act(() => result.current.attachMap(map));
    expect(map.setView).toHaveBeenCalledWith([32, 34], 17);
  });

  it("tells moves made by the app from moves made by the user", () => {
    const { result } = renderHook(() => useMapViewport());
    act(() => result.current.attachMap(fakeMap()));

    act(() => result.current.centerOn([32, 34]));
    act(() => result.current.reportMove(MOVE));
    expect(result.current.movedByApp).toBe(true);

    // The next report has no app command before it: the user dragged the map
    act(() => result.current.reportMove({ ...MOVE }));
    expect(result.current.movedByApp).toBe(false);
  });

  it("keeps the same center object while the bounds are the same (safe as a dependency)", () => {
    const { result, rerender } = renderHook(() => useMapViewport());
    act(() => result.current.reportMove(MOVE));
    const center = result.current.center;

    rerender();
    expect(result.current.center).toBe(center);
  });

  it("remembers where the map looks after every move", () => {
    const { result } = renderHook(() => useMapViewport());

    act(() => result.current.reportMove({ ...MOVE, center: [32.5, 34.5], zoom: 18 }));
    expect(recallMapView()).toEqual({ center: [32.5, 34.5], zoom: 18 });
  });

  it("a map built later starts where the earlier one was looking (coming back from another page)", () => {
    expect(renderHook(() => useMapViewport()).result.current.initialView).toBeNull();

    rememberMapView({ center: [32.5, 34.5], zoom: 18 });
    const { result } = renderHook(() => useMapViewport());
    expect(result.current.initialView).toEqual({ center: [32.5, 34.5], zoom: 18 });
  });
});
