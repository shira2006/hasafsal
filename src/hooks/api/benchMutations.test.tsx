import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Bench, Bounds } from "../../types";

const mocks = vi.hoisted(() => ({
  takeImpl: (async () => true) as (bench: unknown) => Promise<boolean>,
  reportImpl: (async () => "removed") as (bench: unknown) => Promise<string>,
  replaceImpl: (async (bench: unknown) => bench) as (bench: unknown, draft: unknown) => Promise<unknown>,
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("../../api/benches", () => ({
  createBench: async () => ({}),
  takeBench: (bench: unknown) => mocks.takeImpl(bench),
  reportMissing: (bench: unknown) => mocks.reportImpl(bench),
  replaceBench: (bench: unknown, draft: unknown) => mocks.replaceImpl(bench, draft),
}));
vi.mock("../../lib/toast", () => ({ toast: mocks.toast }));
vi.mock("../../lib/errors", () => ({ friendlyError: (_error: unknown, fallback: string) => fallback }));

import { benchKeys, isOwnRemoval } from "./benchCache";
import { useRemoveBench, useUpdateBench } from "./benchMutations";

const AREA: Bounds = { south: 32, north: 33, west: 34, east: 35 };
const bench = { id: "a", lat: 32.5, lng: 34.5 } as Bench;
const draft = { photo: null, keepExistingPhoto: false, description: "x", categories: [] };

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  client.setQueryData(benchKeys.list(AREA), [bench]);
  client.setQueryData(benchKeys.detail("a"), bench);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, wrapper };
}

describe("useRemoveBench", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.takeImpl = async () => true;
  });

  it("takes the bench off the screen at once, marked as our own removal", async () => {
    let finish: (value: boolean) => void = () => {};
    mocks.takeImpl = () => new Promise((resolve) => (finish = resolve));
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "took", successMessage: "done", tone: "success" }));
    await waitFor(() => expect(client.getQueryData(benchKeys.detail("a"))).toBeNull()); // before the server answered
    expect(client.getQueryData<Bench[]>(benchKeys.list(AREA))).toEqual([]);
    expect(isOwnRemoval(client, "a")).toBe(true);

    await act(async () => finish(true));
    await waitFor(() => expect(mocks.toast.success).toHaveBeenCalledWith("done"));
  });

  it("puts the bench back, and tells the user, if the server refuses", async () => {
    mocks.takeImpl = async () => {
      throw new Error("no");
    };
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "took", successMessage: "done", tone: "success" }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalled());

    expect(client.getQueryData(benchKeys.detail("a"))).toEqual(bench);
    expect(client.getQueryData<Bench[]>(benchKeys.list(AREA))).toEqual([bench]);
    expect(isOwnRemoval(client, "a")).toBe(false);
  });

  it("says so when someone else removed it first", async () => {
    mocks.takeImpl = async () => false;
    const { wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "took", successMessage: "done", tone: "success" }));
    await waitFor(() => expect(mocks.toast.info).toHaveBeenCalled());
    expect(mocks.toast.success).not.toHaveBeenCalled();
  });
});

describe("useRemoveBench: 'not here' is a report", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.reportImpl = async () => "removed";
  });

  it("when the report removes the bench (the poster, or a second person), it stays off the screen", async () => {
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "missing", successMessage: "removed it", tone: "info" }));
    await waitFor(() => expect(mocks.toast.info).toHaveBeenCalledWith("removed it"));
    expect(client.getQueryData(benchKeys.detail("a"))).toBeNull();
  });

  it("after a single report the bench is still there for everyone: it comes back, with a thank-you", async () => {
    mocks.reportImpl = async () => "recorded";
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "missing", successMessage: "removed it", tone: "info" }));
    await waitFor(() => expect(mocks.toast.info).toHaveBeenCalledTimes(1));

    expect(mocks.toast.info).not.toHaveBeenCalledWith("removed it");
    expect(client.getQueryData(benchKeys.detail("a"))).toEqual(bench);
    expect(client.getQueryData<Bench[]>(benchKeys.list(AREA))).toEqual([bench]);
    expect(isOwnRemoval(client, "a")).toBe(false);
  });

  it("a bench that was already removed is reported as gone", async () => {
    mocks.reportImpl = async () => "gone";
    const { wrapper } = setup();
    const { result } = renderHook(() => useRemoveBench(), { wrapper });

    act(() => result.current.mutate({ bench, kind: "missing", successMessage: "removed it", tone: "info" }));
    await waitFor(() => expect(mocks.toast.info).toHaveBeenCalledTimes(1));
    expect(mocks.toast.info).not.toHaveBeenCalledWith("removed it");
  });
});

describe("useUpdateBench", () => {
  beforeEach(() => vi.clearAllMocks());

  it("replaces the old bench with the new one, quietly (the removal is ours)", async () => {
    const newBench = { id: "b", lat: 32.5, lng: 34.5 } as Bench;
    mocks.replaceImpl = async () => newBench;
    const onUpdated = vi.fn();
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useUpdateBench({ onUpdated }), { wrapper });

    act(() => result.current.mutate({ bench, draft }));
    await waitFor(() => expect(onUpdated).toHaveBeenCalled());

    expect(client.getQueryData(benchKeys.detail("a"))).toBeNull();
    expect(client.getQueryData(benchKeys.detail("b"))).toEqual(newBench);
    expect(client.getQueryData<Bench[]>(benchKeys.list(AREA))?.map((item) => item.id)).toEqual(["b"]);
    expect(isOwnRemoval(client, "a")).toBe(true);
  });

  it("a failed update leaves the old bench as it was, and forgets the mark", async () => {
    mocks.replaceImpl = async () => {
      throw new Error("no");
    };
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useUpdateBench({ onUpdated: vi.fn() }), { wrapper });

    act(() => result.current.mutate({ bench, draft }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalled());

    expect(client.getQueryData(benchKeys.detail("a"))).toEqual(bench);
    expect(isOwnRemoval(client, "a")).toBe(false);
  });
});
