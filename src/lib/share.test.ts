import { describe, expect, it } from "vitest";
import { benchIdFromHash } from "./share";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("benchIdFromHash", () => {
  it("reads the bench id from a shared link hash", () => {
    expect(benchIdFromHash(`#/b/${ID}`)).toBe(ID);
  });

  it("returns null for other hashes", () => {
    expect(benchIdFromHash("#/about")).toBeNull();
    expect(benchIdFromHash("#/")).toBeNull();
    expect(benchIdFromHash("")).toBeNull();
  });

  it("returns null when the id is not a UUID (so garbage in the URL never reaches the database)", () => {
    expect(benchIdFromHash("#/b/not-an-id")).toBeNull();
    expect(benchIdFromHash(`#/b/${ID}/extra`)).toBeNull();
  });
});
