import type { LoaderFunctionArgs, ShouldRevalidateFunctionArgs } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Bench } from "../../../types";

// A plain function instead of vi.fn(): vitest's spy tracker trips over promises that reject on purpose
const mocks = vi.hoisted(() => ({
  fetchImpl: (async () => null) as (id: string) => Promise<unknown>,
  fetchedIds: [] as string[],
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("../../../api/benches", () => ({
  fetchBenchById: (id: string) => {
    mocks.fetchedIds.push(id);
    return mocks.fetchImpl(id);
  },
  fetchBenchesInBounds: async () => [],
  fetchNearestBench: async () => null,
}));
vi.mock("../../../lib/toast", () => ({ toast: mocks.toast }));
vi.mock("../../../lib/errors", () => ({ friendlyError: (_error: unknown, fallback: string) => fallback }));

import { benchKeys, markOwnRemoval } from "../../../hooks/api/benchCache";
import { queryClient } from "../../../lib/queryClient";
import { benchLoader, benchShouldRevalidate } from "./benchLoader";

const ID = "123e4567-e89b-12d3-a456-426614174000";
const FUTURE = new Date(Date.now() + 3_600_000).toISOString();
const PAST = new Date(Date.now() - 3_600_000).toISOString();
const bench = (expires_at = FUTURE) => ({ id: ID, lat: 32, lng: 34, expires_at }) as Bench;

const load = (benchId: string, search = "") =>
  benchLoader({ params: { benchId }, request: new Request(`http://localhost/b/${benchId}${search}`) } as unknown as LoaderFunctionArgs);

/** The redirect the loader threw (a Response), or null if it returned a bench. */
async function redirectOf(promise: Promise<unknown>) {
  const result = await promise.then(
    () => null,
    (thrown) => thrown as Response
  );
  return result && { status: result.status, to: result.headers.get("Location") };
}

describe("benchLoader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    queryClient.setDefaultOptions({ queries: { retry: false, staleTime: Number.POSITIVE_INFINITY } });
    mocks.fetchedIds.length = 0;
    mocks.fetchImpl = async () => null;
  });

  it("gives the panel a bench that exists, loaded by id (a shared link)", async () => {
    mocks.fetchImpl = async () => bench();
    expect(await load(ID)).toMatchObject({ id: ID });
    expect(mocks.fetchedIds).toEqual([ID]);
    expect(mocks.toast.info).not.toHaveBeenCalled();
  });

  it("takes a bench the map already loaded from the cache, without asking the server (tapping a notice)", async () => {
    queryClient.setQueryData(benchKeys.detail(ID), bench());
    expect(await load(ID)).toMatchObject({ id: ID });
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("a bench that does not exist sends the user back to the map, and says why", async () => {
    mocks.fetchImpl = async () => null;
    expect(await redirectOf(load(ID))).toEqual({ status: 302, to: "/" });
    expect(mocks.toast.info).toHaveBeenCalledTimes(1);
  });

  it("keeps the place the map was looking at", async () => {
    expect(await redirectOf(load(ID, "?at=32.08530,34.78180,17"))).toEqual({ status: 302, to: "/?at=32.08530,34.78180,17" });
  });

  it("a bench that was removed while its panel was open (the cache says null) also leaves", async () => {
    queryClient.setQueryData(benchKeys.detail(ID), null);
    expect(await redirectOf(load(ID))).toMatchObject({ status: 302 });
    expect(mocks.fetchedIds).toEqual([]);
  });

  it("an expired bench leaves", async () => {
    queryClient.setQueryData(benchKeys.detail(ID), bench(PAST));
    expect(await redirectOf(load(ID))).toMatchObject({ status: 302 });
    expect(mocks.toast.info).toHaveBeenCalledTimes(1);
  });

  it("leaves quietly when THIS browser removed the bench (the action already said so)", async () => {
    queryClient.setQueryData(benchKeys.detail(ID), null);
    markOwnRemoval(queryClient, ID);
    expect(await redirectOf(load(ID))).toMatchObject({ status: 302 });
    expect(mocks.toast.info).not.toHaveBeenCalled();
  });

  it("a garbage id never reaches the server", async () => {
    expect(await redirectOf(load("not-an-id"))).toMatchObject({ status: 302 });
    expect(mocks.fetchedIds).toEqual([]);
    expect(mocks.toast.info).toHaveBeenCalledTimes(1);
  });

  it("when the bench fails to load, it tells the user and goes back to the map", async () => {
    mocks.fetchImpl = async () => {
      throw new Error("offline");
    };
    expect(await redirectOf(load(ID))).toMatchObject({ status: 302, to: "/" });
    expect(mocks.toast.error).toHaveBeenCalledTimes(1);
  });
});

describe("benchShouldRevalidate", () => {
  const args = (from: string, to: string, defaultShouldRevalidate = true) =>
    ({ currentUrl: new URL(from, "http://localhost"), nextUrl: new URL(to, "http://localhost"), defaultShouldRevalidate }) as ShouldRevalidateFunctionArgs;

  it("does not reload the bench when only the map's view in the URL changed (every pan)", () => {
    expect(benchShouldRevalidate(args(`/b/${ID}?at=1,2,3`, `/b/${ID}?at=4,5,6`))).toBe(false);
  });

  it("does reload when asked to (the same URL), or when the URL really changed", () => {
    expect(benchShouldRevalidate(args(`/b/${ID}?at=1,2,3`, `/b/${ID}?at=1,2,3`))).toBe(true);
    expect(benchShouldRevalidate(args(`/b/${ID}`, "/b/another"))).toBe(true);
  });

  it("follows the router's own default when it says no", () => {
    expect(benchShouldRevalidate(args(`/b/${ID}`, `/b/${ID}/update`, false))).toBe(false);
  });
});
