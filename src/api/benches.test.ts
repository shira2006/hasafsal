import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Bench } from "../types";

// The Supabase client is replaced by a recorder: these tests check WHAT the browser asks the database to do.
const mocks = vi.hoisted(() => {
  const calls = { rpc: [] as [string, unknown][], uploads: [] as string[], removes: 0, deletes: 0, inserts: [] as unknown[] };
  const state = { rpcResult: { data: null as unknown, error: null as unknown } };
  const supabase = {
    rpc: async (name: string, args: unknown) => {
      calls.rpc.push([name, args]);
      return state.rpcResult;
    },
    storage: {
      from: () => ({
        upload: async (path: string) => {
          calls.uploads.push(path);
          return { error: null };
        },
        getPublicUrl: (path: string) => ({ data: { publicUrl: `https://x.test/storage/v1/object/public/item-photos/${path}` } }),
        remove: async () => {
          calls.removes++;
          return { error: null };
        },
      }),
    },
    from: () => ({
      insert: (row: unknown) => {
        calls.inserts.push(row);
        return { select: () => ({ single: async () => ({ data: { id: "new" }, error: null }) }) };
      },
      delete: () => {
        calls.deletes++;
        return { eq: async () => ({ error: null }) };
      },
    }),
  };
  return { calls, state, supabase };
});
vi.mock("./supabase", () => ({ supabase: mocks.supabase, PHOTO_BUCKET: "item-photos" }));
vi.mock("./auth", () => ({ ensureUser: async () => "user-1" }));

import { createBench, replaceBench, reportMissing, takeBench } from "./benches";

const old = { id: "old", lat: 32, lng: 34, address: "x", photo_url: "https://x.test/old.jpg", photo_path: "u0/old.jpg" } as Bench;
const photo = new Blob(["x"], { type: "image/jpeg" });

describe("api/benches: removing and replacing goes through the database functions", () => {
  beforeEach(() => {
    mocks.calls.rpc.length = 0;
    mocks.calls.uploads.length = 0;
    mocks.calls.inserts.length = 0;
    mocks.calls.removes = 0;
    mocks.calls.deletes = 0;
    mocks.state.rpcResult = { data: null, error: null };
  });

  it("takeBench calls take_bench with the id, and says whether it removed it", async () => {
    mocks.state.rpcResult = { data: true, error: null };
    expect(await takeBench(old)).toBe(true);
    expect(mocks.calls.rpc).toEqual([["take_bench", { p_id: "old" }]]);

    mocks.state.rpcResult = { data: false, error: null };
    expect(await takeBench(old)).toBe(false);
  });

  it("reportMissing calls report_missing and returns what the database decided", async () => {
    mocks.state.rpcResult = { data: "recorded", error: null };
    expect(await reportMissing(old)).toBe("recorded");
    expect(mocks.calls.rpc).toEqual([["report_missing", { p_id: "old" }]]);
  });

  it("an error from the database is thrown (a rate limit, for example)", async () => {
    mocks.state.rpcResult = { data: null, error: { message: "rate_limited" } };
    await expect(takeBench(old)).rejects.toEqual({ message: "rate_limited" });
  });

  it("replaceBench uploads a new photo into the user's own folder, then replaces in ONE call", async () => {
    mocks.state.rpcResult = { data: { id: "new" }, error: null };
    await replaceBench(old, { photo, description: " new text ".trim(), categories: ["books"], keepExistingPhoto: false });

    expect(mocks.calls.uploads).toHaveLength(1);
    expect(mocks.calls.uploads[0]).toMatch(/^user-1\/.+\.jpg$/);
    const [name, args] = mocks.calls.rpc[0] as [string, Record<string, unknown>];
    expect(name).toBe("replace_bench");
    expect(args).toMatchObject({ p_old_id: "old", p_description: "new text", p_categories: ["books"], p_photo_path: mocks.calls.uploads[0] });
    expect(args.p_photo_url).toContain(mocks.calls.uploads[0]);
  });

  it("replaceBench keeps the old photo when asked to, without uploading anything", async () => {
    mocks.state.rpcResult = { data: { id: "new" }, error: null };
    await replaceBench(old, { photo: null, description: "text", categories: [], keepExistingPhoto: true });

    expect(mocks.calls.uploads).toHaveLength(0);
    expect(mocks.calls.rpc[0][1]).toMatchObject({ p_photo_url: old.photo_url, p_photo_path: old.photo_path });
  });

  it("replaceBench without a photo sends none, and an empty description as null", async () => {
    mocks.state.rpcResult = { data: { id: "new" }, error: null };
    await replaceBench(old, { photo: null, description: "", categories: [], keepExistingPhoto: false });

    expect(mocks.calls.rpc[0][1]).toMatchObject({ p_description: null, p_photo_url: null, p_photo_path: null });
  });

  it("createBench uploads into the user's folder and inserts without choosing who posted it", async () => {
    await createBench({ photo, description: "d", categories: ["home"], address: "a", lat: 1, lng: 2 });

    expect(mocks.calls.uploads[0]).toMatch(/^user-1\//);
    expect(mocks.calls.inserts[0]).toMatchObject({ categories: ["home"] });
    expect(mocks.calls.inserts[0]).not.toHaveProperty("created_by"); // the database fills it from the session
  });

  it("the browser never deletes a row or a photo file by itself", async () => {
    mocks.state.rpcResult = { data: { id: "new" }, error: null };
    await replaceBench(old, { photo, description: "d", categories: [], keepExistingPhoto: false });
    await createBench({ photo, description: "d", categories: [], address: null, lat: 1, lng: 2 });

    expect(mocks.calls.deletes).toBe(0);
    expect(mocks.calls.removes).toBe(0);
  });
});
