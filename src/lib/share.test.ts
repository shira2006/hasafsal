import { describe, expect, it } from "vitest";
import { parseRoute } from "./routes";
import { benchLink } from "./share";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("benchLink", () => {
  it("is a hash link to the bench's route", () => {
    expect(benchLink(ID)).toBe(`${location.origin}/#/b/${ID}`);
  });

  it("opens the bench again: the app reads it back as that bench", () => {
    const hashPath = benchLink(ID).split("#")[1];
    expect(parseRoute(hashPath)).toEqual({ type: "bench", benchId: ID });
  });
});
