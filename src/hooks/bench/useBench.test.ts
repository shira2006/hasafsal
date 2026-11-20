import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Item } from "../../types";

// A plain function instead of vi.fn(): vitest's spy tracker trips over promises that reject on purpose
const mocks = vi.hoisted(() => ({
  fetchImpl: (async () => null) as (id: string) => Promise<unknown>,
  fetchedIds: [] as string[],
}));
vi.mock("../../lib/items", () => ({
  fetchItemById: (id: string) => {
    mocks.fetchedIds.push(id);
    return mocks.fetchImpl(id);
  },
}));
vi.mock("../../lib/toast", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("../../lib/errors", () => ({ friendlyError: (_error: unknown, fallback: string) => fallback }));

import { useBench } from "./useBench";

const ID = "123e4567-e89b-12d3-a456-426614174000";
const bench = { id: ID, lat: 32, lng: 34 } as Item;
const emptyList = () => new Map<string, Item>();

describe("useBench", () => {
  beforeEach(() => {
    mocks.fetchedIds.length = 0;
  });

  it("uses the bench from the map's list at once, without loading it", () => {
    const { result } = renderHook(() => useBench(ID, { benchesById: new Map([[ID, bench]]), rememberBench: vi.fn() }));

    expect(result.current).toEqual({ status: "found", bench });
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("loads a bench that is not in the list (a shared link) and adds it to the map", async () => {
    mocks.fetchImpl = async () => bench;
    const rememberBench = vi.fn();
    const { result } = renderHook(() => useBench(ID, { benchesById: emptyList(), rememberBench }));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current).toEqual({ status: "found", bench }));
    expect(rememberBench).toHaveBeenCalledWith(bench);
    expect(mocks.fetchedIds).toEqual([ID]);
  });

  it("says 'missing' when the bench no longer exists", async () => {
    mocks.fetchImpl = async () => null;
    const { result } = renderHook(() => useBench(ID, { benchesById: emptyList(), rememberBench: vi.fn() }));

    await waitFor(() => expect(result.current.status).toBe("missing"));
  });

  it("says 'failed' when loading fails", async () => {
    mocks.fetchImpl = async () => {
      throw new Error("network");
    };
    const { result } = renderHook(() => useBench(ID, { benchesById: emptyList(), rememberBench: vi.fn() }));

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("never asks the database about an id that is not a UUID", () => {
    const { result } = renderHook(() => useBench("not-an-id", { benchesById: emptyList(), rememberBench: vi.fn() }));

    expect(result.current.status).toBe("missing");
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("keeps showing the bench after the map's list drops it (panning away)", () => {
    const { result, rerender } = renderHook(({ list }) => useBench(ID, { benchesById: list, rememberBench: vi.fn() }), {
      initialProps: { list: new Map([[ID, bench]]) as Map<string, Item> },
    });
    expect(result.current.status).toBe("found");

    rerender({ list: emptyList() });
    expect(result.current).toEqual({ status: "found", bench });
    expect(mocks.fetchedIds).toEqual([]);
  });
});
