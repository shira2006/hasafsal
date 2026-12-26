import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTimedFlag } from "./useTimedFlag";

describe("useTimedFlag", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  describe("showAfterMs (no flashing indicator)", () => {
    const setup = () => renderHook(({ flag }) => useTimedFlag(flag, { showAfterMs: 400 }), { initialProps: { flag: true } });

    it("stays false when the flag turns off before the delay", () => {
      const { result, rerender } = setup();

      act(() => vi.advanceTimersByTime(300));
      expect(result.current).toBe(false);

      rerender({ flag: false });
      act(() => vi.advanceTimersByTime(500));
      expect(result.current).toBe(false);
    });

    it("becomes true once the flag stayed on for the whole delay, and false again when it turns off", () => {
      const { result, rerender } = setup();

      act(() => vi.advanceTimersByTime(400));
      expect(result.current).toBe(true);

      rerender({ flag: false });
      expect(result.current).toBe(false);
    });
  });

  describe("minimumVisibleMs (an animation can finish)", () => {
    const setup = (flag: boolean) => renderHook(({ on }) => useTimedFlag(on, { minimumVisibleMs: 2000 }), { initialProps: { on: flag } });

    it("is visible right away when the flag turns on", () => {
      const { result, rerender } = setup(false);
      expect(result.current).toBe(false);

      rerender({ on: true });
      expect(result.current).toBe(true);
    });

    it("stays visible until the minimum time passed, even if the flag turned off earlier", () => {
      const { result, rerender } = setup(true);

      act(() => vi.advanceTimersByTime(500));
      rerender({ on: false });
      expect(result.current).toBe(true);

      act(() => vi.advanceTimersByTime(1400));
      expect(result.current).toBe(true);

      act(() => vi.advanceTimersByTime(200));
      expect(result.current).toBe(false);
    });

    it("hides at once if the minimum time already passed", () => {
      const { result, rerender } = setup(true);

      act(() => vi.advanceTimersByTime(3000));
      rerender({ on: false });
      expect(result.current).toBe(false);
    });
  });

  it("both together: appears late, and then stays for the minimum", () => {
    const { result, rerender } = renderHook(({ flag }) => useTimedFlag(flag, { showAfterMs: 400, minimumVisibleMs: 2000 }), {
      initialProps: { flag: true },
    });

    act(() => vi.advanceTimersByTime(400));
    expect(result.current).toBe(true);

    rerender({ flag: false });
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current).toBe(false);
  });
});
