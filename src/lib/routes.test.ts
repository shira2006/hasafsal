import { describe, expect, it } from "vitest";
import { ROUTES, isBenchId, isPanelRoute, parseRoute, parseUpdateMode, selectedBenchIdOf } from "./routes";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("parseRoute", () => {
  it("knows the map, About and the add sheet", () => {
    expect(parseRoute("/")).toEqual({ type: "map" });
    expect(parseRoute("/about")).toEqual({ type: "about" });
    expect(parseRoute("/add")).toEqual({ type: "add" });
  });

  it("reads a bench from /b/<id>", () => {
    expect(parseRoute(`/b/${ID}`)).toEqual({ type: "bench", benchId: ID });
  });

  it("reads the update sheet and its mode", () => {
    expect(parseRoute(`/b/${ID}/update`, "?mode=took")).toEqual({ type: "update", benchId: ID, mode: "took" });
    expect(parseRoute(`/b/${ID}/update`, "?mode=added")).toEqual({ type: "update", benchId: ID, mode: "added" });
  });

  it("an unknown or missing mode means 'added' (the bench stays): the safe default", () => {
    expect(parseUpdateMode(null)).toBe("added");
    expect(parseUpdateMode("anything")).toBe("added");
    expect(parseRoute(`/b/${ID}/update`)).toEqual({ type: "update", benchId: ID, mode: "added" });
  });

  it("treats anything unknown as the map, and never accepts a bench id that is not a UUID", () => {
    expect(parseRoute("/nowhere")).toEqual({ type: "map" });
    expect(parseRoute("/b/not-an-id")).toEqual({ type: "map" });
    expect(parseRoute(`/b/${ID}/extra/segments`)).toEqual({ type: "map" });
  });

  it("round-trips the URLs we build", () => {
    expect(parseRoute(ROUTES.bench(ID))).toEqual({ type: "bench", benchId: ID });
    const [path, search] = ROUTES.update(ID, "took").split("?");
    expect(parseRoute(path, `?${search}`)).toEqual({ type: "update", benchId: ID, mode: "took" });
    expect(parseRoute(ROUTES.add)).toEqual({ type: "add" });
    expect(parseRoute(ROUTES.about)).toEqual({ type: "about" });
    expect(parseRoute(ROUTES.map)).toEqual({ type: "map" });
  });
});

describe("route helpers", () => {
  it("bench, update and add are panels; the map and About are not", () => {
    expect(isPanelRoute({ type: "bench", benchId: ID })).toBe(true);
    expect(isPanelRoute({ type: "update", benchId: ID, mode: "took" })).toBe(true);
    expect(isPanelRoute({ type: "add" })).toBe(true);
    expect(isPanelRoute({ type: "map" })).toBe(false);
    expect(isPanelRoute({ type: "about" })).toBe(false);
  });

  it("the selected bench is the one the bench or update screen is about", () => {
    expect(selectedBenchIdOf({ type: "bench", benchId: ID })).toBe(ID);
    expect(selectedBenchIdOf({ type: "update", benchId: ID, mode: "added" })).toBe(ID);
    expect(selectedBenchIdOf({ type: "add" })).toBeNull();
    expect(selectedBenchIdOf({ type: "map" })).toBeNull();
  });

  it("isBenchId accepts UUIDs only", () => {
    expect(isBenchId(ID)).toBe(true);
    expect(isBenchId("nope")).toBe(false);
    expect(isBenchId(undefined)).toBe(false);
  });
});
