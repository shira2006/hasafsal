import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { usePanelNavigation } from "./usePanelNavigation";

const ID = "123e4567-e89b-12d3-a456-426614174000";
const OTHER_ID = "223e4567-e89b-12d3-a456-426614174000";
const AT = "32.08530,34.78180,17";

/** Renders the hook inside a router that starts at `entries`, and also reports the current URL. */
function setup(entries: string[]) {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={entries}>{children}</MemoryRouter>;
  return renderHook(
    () => {
      const location = useLocation();
      return { nav: usePanelNavigation(), url: location.pathname + location.search };
    },
    { wrapper }
  );
}

describe("usePanelNavigation", () => {
  it("opens a bench from the map, and Back closes it", () => {
    const { result } = setup(["/"]);

    act(() => result.current.nav.openBench(ID));
    expect(result.current.url).toBe(`/b/${ID}`);

    act(() => result.current.nav.closePanel()); // opened from the map inside the app: go Back
    expect(result.current.url).toBe("/");
  });

  it("keeps the map's view in the URL while panels open and close", () => {
    const { result } = setup([`/?at=${AT}`]);

    act(() => result.current.nav.openBench(ID));
    expect(result.current.url).toBe(`/b/${ID}?at=${AT}`);

    act(() => result.current.nav.openUpdate(ID, "took"));
    expect(result.current.url).toBe(`/b/${ID}/update?mode=took&at=${AT}`);

    act(() => result.current.nav.openAdd());
    expect(result.current.url).toBe(`/add?at=${AT}`);
  });

  it("switching from one bench to another replaces the history entry (no pile-up)", () => {
    const { result } = setup(["/"]);

    act(() => result.current.nav.openBench(ID));
    act(() => result.current.nav.openBench(OTHER_ID));
    expect(result.current.url).toBe(`/b/${OTHER_ID}`);

    act(() => result.current.nav.closePanel());
    expect(result.current.url).toBe("/"); // one Back is enough: the first bench was replaced
  });

  it("opens the update sheet with its mode, and Cancel goes back to the bench", () => {
    const { result } = setup(["/"]);

    act(() => result.current.nav.openBench(ID));
    act(() => result.current.nav.openUpdate(ID, "took"));
    expect(result.current.url).toBe(`/b/${ID}/update?mode=took`);

    act(() => result.current.nav.openBench(ID));
    expect(result.current.url).toBe(`/b/${ID}`);
  });

  it("closing a panel that was opened straight from a link goes to the map, keeping the view", () => {
    const { result } = setup([`/b/${ID}?at=${AT}`]);

    act(() => result.current.nav.closePanel());
    expect(result.current.url).toBe(`/?at=${AT}`);
  });

  it("a link-opened panel stays 'from a link' after switching to another bench (Back would leave the app)", () => {
    const { result } = setup([`/b/${ID}`]);

    act(() => result.current.nav.openBench(OTHER_ID));
    act(() => result.current.nav.closePanel());
    expect(result.current.url).toBe("/");
  });
});
