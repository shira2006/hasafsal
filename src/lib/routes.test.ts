import { createMemoryRouter, matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";
import { PANEL_PATTERNS, ROUTES, ROUTE_PATTERNS, isBenchId } from "./routes";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("ROUTES and ROUTE_PATTERNS", () => {
  const routes = [
    {
      path: "/",
      children: [
        { path: ROUTE_PATTERNS.bench, children: [{ index: true }, { path: ROUTE_PATTERNS.update }] },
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

  it("each full panel pattern matches only its own URL", () => {
    const matches = (pattern: string, url: string) => matchRoutes([{ path: pattern }], url) !== null;
    expect(matches(PANEL_PATTERNS.bench, ROUTES.bench(ID))).toBe(true);
    expect(matches(PANEL_PATTERNS.bench, ROUTES.update(ID))).toBe(false);
    expect(matches(PANEL_PATTERNS.update, ROUTES.update(ID))).toBe(true);
    expect(matches(PANEL_PATTERNS.add, ROUTES.add)).toBe(true);
    expect(matches(PANEL_PATTERNS.add, ROUTES.map)).toBe(false);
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

