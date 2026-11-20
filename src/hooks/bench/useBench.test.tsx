import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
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
  fetchItemsInBounds: async () => [],
}));
vi.mock("../../lib/toast", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("../../lib/errors", () => ({ friendlyError: (_error: unknown, fallback: string) => fallback }));

import { addBenchToCache, benchKeys, removeBenchFromCache } from "../../queries/benchCache";
import { useBench } from "./useBench";

const ID = "123e4567-e89b-12d3-a456-426614174000";
const bench = { id: ID, lat: 32, lng: 34 } as Item;

/** A fresh cache for each test; data counts as fresh forever, so only a missing entry is loaded. */
function setup(benchId: string | undefined, seed?: (client: QueryClient) => void) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Number.POSITIVE_INFINITY } } });
  seed?.(client);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, ...renderHook(() => useBench(benchId), { wrapper }) };
}

describe("useBench", () => {
  beforeEach(() => {
    mocks.fetchedIds.length = 0;
  });

  it("uses the bench the map already loaded at once, without asking the server", () => {
    const { result } = setup(ID, (client) => client.setQueryData(benchKeys.detail(ID), bench));

    expect(result.current).toEqual({ status: "found", bench });
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("loads a bench that is not in the cache (a shared link)", async () => {
    mocks.fetchImpl = async () => bench;
    const { result } = setup(ID);

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current).toEqual({ status: "found", bench }));
    expect(mocks.fetchedIds).toEqual([ID]);
  });

  it("says 'missing' when the bench no longer exists", async () => {
    mocks.fetchImpl = async () => null;
    const { result } = setup(ID);

    await waitFor(() => expect(result.current.status).toBe("missing"));
  });

  it("says 'failed' when loading fails", async () => {
    mocks.fetchImpl = async () => {
      throw new Error("network");
    };
    const { result } = setup(ID);

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("never asks the database about an id that is not a UUID", () => {
    const { result } = setup("not-an-id");

    expect(result.current.status).toBe("missing");
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("turns 'missing' by itself when the bench is deleted while it is shown (the panel is derived from the data)", async () => {
    const { result, client } = setup(ID, (seeded) => addBenchToCache(seeded, bench));
    expect(result.current.status).toBe("found");

    act(() => removeBenchFromCache(client, ID));
    await waitFor(() => expect(result.current.status).toBe("missing")); // the cache notifies on the next tick
  });
});
