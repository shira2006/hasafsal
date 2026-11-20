import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDelayedFlag } from "./useDelayedFlag";

describe("useDelayedFlag", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("stays false when the flag turns off before the delay (no flashing indicator)", () => {
    const { result, rerender } = renderHook(({ flag }) => useDelayedFlag(flag, 400), { initialProps: { flag: true } });

    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe(false);

    rerender({ flag: false });
    act(() => vi.advanceTimersByTime(500));
    expect(result.current).toBe(false);
  });

  it("becomes true once the flag stayed on for the whole delay, and false again when it turns off", () => {
    const { result, rerender } = renderHook(({ flag }) => useDelayedFlag(flag, 400), { initialProps: { flag: true } });

    act(() => vi.advanceTimersByTime(400));
    expect(result.current).toBe(true);

    rerender({ flag: false });
    expect(result.current).toBe(false);
  });
});
