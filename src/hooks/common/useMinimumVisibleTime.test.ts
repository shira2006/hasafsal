import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMinimumVisibleTime } from "./useMinimumVisibleTime";

describe("useMinimumVisibleTime", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is visible right away when the flag turns on", () => {
    const { result, rerender } = renderHook(({ flag }) => useMinimumVisibleTime(flag, 2000), { initialProps: { flag: false } });
    expect(result.current).toBe(false);

    rerender({ flag: true });
    expect(result.current).toBe(true);
  });

  it("stays visible until the minimum time passed, even if the flag turned off earlier", () => {
    const { result, rerender } = renderHook(({ flag }) => useMinimumVisibleTime(flag, 2000), { initialProps: { flag: true } });

    act(() => vi.advanceTimersByTime(500));
    rerender({ flag: false });
    expect(result.current).toBe(true);

    act(() => vi.advanceTimersByTime(1400));
    expect(result.current).toBe(true);

    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe(false);
  });

  it("hides immediately if the minimum time already passed", () => {
    const { result, rerender } = renderHook(({ flag }) => useMinimumVisibleTime(flag, 2000), { initialProps: { flag: true } });

    act(() => vi.advanceTimersByTime(3000));
    rerender({ flag: false });
    act(() => vi.advanceTimersByTime(0));
    expect(result.current).toBe(false);
  });
});
