import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it } from "vitest";
import type { Bounds, Bench } from "../../types";
import { addBenchToCache, benchKeys, removeBenchFromCache } from "./benchCache";

const TEL_AVIV: Bounds = { south: 32.0, north: 32.2, west: 34.7, east: 34.9 };
const HAIFA: Bounds = { south: 32.7, north: 32.9, west: 34.9, east: 35.1 };
const bench = (id: string, lat: number, lng: number) => ({ id, lat, lng }) as Bench;

describe("benchCache", () => {
  let client: QueryClient;
  beforeEach(() => {
    client = new QueryClient();
  });

  it("a new bench appears in the list of every area that contains it, and not in the others", () => {
    client.setQueryData(benchKeys.list(TEL_AVIV), [] as Bench[]);
    client.setQueryData(benchKeys.list(HAIFA), [] as Bench[]);

    addBenchToCache(client, bench("a", 32.1, 34.8));

    expect(client.getQueryData<Bench[]>(benchKeys.list(TEL_AVIV))?.map((b) => b.id)).toEqual(["a"]);
    expect(client.getQueryData<Bench[]>(benchKeys.list(HAIFA))).toEqual([]);
    expect(client.getQueryData(benchKeys.detail("a"))).toMatchObject({ id: "a" });
  });

  it("adding the same bench twice does not duplicate it (a Realtime event after our own publish)", () => {
    client.setQueryData(benchKeys.list(TEL_AVIV), [] as Bench[]);

    addBenchToCache(client, bench("a", 32.1, 34.8));
    addBenchToCache(client, bench("a", 32.1, 34.8));

    expect(client.getQueryData<Bench[]>(benchKeys.list(TEL_AVIV))).toHaveLength(1);
  });

  it("ignores a list entry that has no area (it must never crash the publish)", () => {
    client.setQueryData(benchKeys.lists(), [] as Bench[]);
    client.setQueryData(benchKeys.list(TEL_AVIV), [] as Bench[]);

    expect(() => addBenchToCache(client, bench("a", 32.1, 34.8))).not.toThrow();
    expect(client.getQueryData<Bench[]>(benchKeys.list(TEL_AVIV))).toHaveLength(1);
  });

  it("a removed bench leaves every list, and its own entry becomes null (so an open panel notices)", () => {
    client.setQueryData(benchKeys.list(TEL_AVIV), [bench("a", 32.1, 34.8), bench("b", 32.1, 34.8)]);
    client.setQueryData(benchKeys.detail("a"), bench("a", 32.1, 34.8));

    removeBenchFromCache(client, "a");

    expect(client.getQueryData<Bench[]>(benchKeys.list(TEL_AVIV))?.map((b) => b.id)).toEqual(["b"]);
    expect(client.getQueryData(benchKeys.detail("a"))).toBeNull();
  });
});
