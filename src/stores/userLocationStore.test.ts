import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useUserLocationStore, useUserPosition, useWatchUserLocation } from "./userLocationStore";

vi.mock("../lib/toast", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

interface FakeFix {
  coords: { latitude: number; longitude: number; accuracy: number };
}

/** A GPS we control: `fix()` delivers a position to whoever is watching. */
function installFakeGps() {
  let onFix: ((fix: FakeFix) => void) | null = null;
  const clearWatch = vi.fn();
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: {
      watchPosition: (success: (fix: FakeFix) => void) => {
        onFix = success;
        return 7;
      },
      clearWatch,
    },
  });
  return {
    clearWatch,
    fix: (latitude: number, longitude: number, accuracy = 10) => onFix?.({ coords: { latitude, longitude, accuracy } }),
  };
}

describe("userLocationStore", () => {
  beforeEach(() => useUserLocationStore.setState({ position: null, accuracyMeters: null }));
  afterEach(() => Reflect.deleteProperty(navigator, "geolocation"));

  it("has no position until the GPS reports one", () => {
    installFakeGps();
    const { result } = renderHook(() => {
      useWatchUserLocation();
      return useUserPosition();
    });
    expect(result.current).toBeNull();
  });

  it("any component reads the latest GPS position", () => {
    const gps = installFakeGps();
    const { result } = renderHook(() => {
      useWatchUserLocation();
      return useUserPosition();
    });

    act(() => gps.fix(32.0853, 34.7818));
    expect(result.current).toEqual([32.0853, 34.7818]);
    act(() => gps.fix(32.09, 34.78));
    expect(result.current).toEqual([32.09, 34.78]);
  });

  it("stops watching when the map goes away, but remembers the last position", () => {
    const gps = installFakeGps();
    const { unmount } = renderHook(() => useWatchUserLocation());
    act(() => gps.fix(32.0853, 34.7818, 12));

    unmount();
    expect(gps.clearWatch).toHaveBeenCalledWith(7);
    expect(useUserLocationStore.getState()).toEqual({ position: [32.0853, 34.7818], accuracyMeters: 12 });
  });
});
