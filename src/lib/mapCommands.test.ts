import type L from "leaflet";
import { describe, expect, it, vi } from "vitest";
import { APP_MOVE_EVENT, centerOnPoint } from "./mapCommands";

const fakeMap = () => ({ setView: vi.fn(), fire: vi.fn() }) as unknown as L.Map & { setView: ReturnType<typeof vi.fn>; fire: ReturnType<typeof vi.fn> };

describe("mapCommands", () => {
  it("centerOnPoint puts the point in the middle of the map at the default zoom", () => {
    const map = fakeMap();
    centerOnPoint(map, [32, 34]);
    expect(map.setView).toHaveBeenCalledWith([32, 34], 17);
  });

  it("a command says the move is the app's, before it moves the map", () => {
    const map = fakeMap();
    centerOnPoint(map, [32, 34]);

    expect(map.fire).toHaveBeenCalledWith(APP_MOVE_EVENT);
    expect(map.fire.mock.invocationCallOrder[0]).toBeLessThan(map.setView.mock.invocationCallOrder[0]);
  });
});
