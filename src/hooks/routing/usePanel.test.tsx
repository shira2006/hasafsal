import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { usePanel } from "./usePanel";

const ID = "123e4567-e89b-12d3-a456-426614174000";

const panelAt = (url: string) =>
  renderHook(() => usePanel(), { wrapper: ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter> }).result.current;

describe("usePanel", () => {
  it("the plain map has no panel", () => {
    expect(panelAt("/")).toEqual({ kind: "none", benchId: null });
    expect(panelAt("/?at=32.08530,34.78180,17")).toEqual({ kind: "none", benchId: null });
  });

  it("a bench, its update sheet and the add sheet", () => {
    expect(panelAt(`/b/${ID}`)).toEqual({ kind: "bench", benchId: ID });
    expect(panelAt(`/b/${ID}/update`)).toEqual({ kind: "update", benchId: ID });
    expect(panelAt("/add?pin=32,34&placing=1")).toEqual({ kind: "add", benchId: null });
  });

  it("a bench URL with a garbage id is still the bench panel, but has no usable id", () => {
    expect(panelAt("/b/not-an-id")).toEqual({ kind: "bench", benchId: null });
  });

  it("the About page is not a panel", () => {
    expect(panelAt("/about")).toEqual({ kind: "none", benchId: null });
  });
});
