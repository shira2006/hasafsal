import { createMemoryRouter, matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";
import { OPEN_BENCH_PATTERN, ROUTES, ROUTE_PATTERNS, isBenchId, parseUpdateMode } from "./routes";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("ROUTES and ROUTE_PATTERNS", () => {
  const routes = [
    {
      path: "/",
      children: [
        { path: ROUTE_PATTERNS.bench },
        { path: ROUTE_PATTERNS.update },
        { path: ROUTE_PATTERNS.add },
      ],
    },
    { path: ROUTE_PATTERNS.about },
  ];

  it("every URL we build is matched by a route we declared", () => {
    for (const url of [ROUTES.map, ROUTES.bench(ID), ROUTES.update(ID), ROUTES.add, ROUTES.about]) {
      expect(matchRoutes(routes, url), url).not.toBeNull();
    }
  });

  it("the open-bench pattern covers the bench panel and the update sheet, not the others", () => {
    const matches = (url: string) => matchRoutes([{ path: OPEN_BENCH_PATTERN }], url) !== null;
    expect(matches(ROUTES.bench(ID))).toBe(true);
    expect(matches(ROUTES.update(ID))).toBe(true);
    expect(matches(ROUTES.add)).toBe(false);
    expect(matches(ROUTES.map)).toBe(false);
  });

  it("builds a router without complaints (the patterns are valid)", () => {
    expect(() => createMemoryRouter(routes)).not.toThrow();
  });
});

describe("isBenchId", () => {
  it("accepts a UUID and nothing else (garbage never reaches the database)", () => {
    expect(isBenchId(ID)).toBe(true);
    expect(isBenchId("not-an-id")).toBe(false);
    expect(isBenchId(undefined)).toBe(false);
    expect(isBenchId(`${ID}; drop table items`)).toBe(false);
  });
});

describe("parseUpdateMode", () => {
  it("only 'took' means took; anything else is the safe default 'added'", () => {
    expect(parseUpdateMode("took")).toBe("took");
    expect(parseUpdateMode("added")).toBe("added");
    expect(parseUpdateMode(null)).toBe("added");
    expect(parseUpdateMode("nonsense")).toBe("added");
  });
});
