import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Item } from "../types";
import { useActivePanel } from "./useActivePanel";

const bench = { id: "bench-1", lat: 32, lng: 34 } as Item;

describe("useActivePanel", () => {
  it("starts with no panel", () => {
    const { result } = renderHook(() => useActivePanel());
    expect(result.current.panel).toEqual({ type: "none" });
    expect(result.current.selectedBenchId).toBeNull();
  });

  it("only one panel is open at a time: opening another replaces the first", () => {
    const { result } = renderHook(() => useActivePanel());

    act(() => result.current.showBench("bench-1"));
    expect(result.current.panel).toEqual({ type: "bench", benchId: "bench-1" });

    act(() => result.current.startAdd());
    expect(result.current.panel).toEqual({ type: "add" });
    expect(result.current.selectedBenchId).toBeNull();

    act(() => result.current.startUpdate(bench, "took"));
    expect(result.current.panel).toEqual({ type: "update", bench, mode: "took" });

    act(() => result.current.closePanel());
    expect(result.current.panel).toEqual({ type: "none" });
  });

  it("highlights the bench for both the bench panel and its update panel", () => {
    const { result } = renderHook(() => useActivePanel());

    act(() => result.current.showBench("bench-2"));
    expect(result.current.selectedBenchId).toBe("bench-2");

    act(() => result.current.startUpdate(bench, "added"));
    expect(result.current.selectedBenchId).toBe("bench-1");
  });
});
