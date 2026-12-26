import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNow } from "./useNow";

describe("useNow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-16T10:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("moves on once the deadline has passed", () => {
    const start = Date.now();
    const { result } = renderHook(() => useNow(start + 5000));
    expect(result.current).toBe(start);

    act(() => {
      vi.advanceTimersByTime(5100);
    });
    expect(result.current).toBeGreaterThanOrEqual(start + 5000);
  });

  it("does nothing without a deadline", () => {
    const start = Date.now();
    const { result } = renderHook(() => useNow(null));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(result.current).toBe(start);
  });

  it("a far deadline does not fire at once", () => {
    const start = Date.now();
    const tenYears = 10 * 365 * 24 * 3600 * 1000;
    const { result } = renderHook(() => useNow(start + tenYears));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(start);
  });
});
