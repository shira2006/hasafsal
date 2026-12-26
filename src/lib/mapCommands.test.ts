import type { Map as MapLibreMap } from "maplibre-gl";
import { describe, expect, it, vi } from "vitest";
import { APP_MOVE_EVENT, CENTER_ZOOM, centerOnPoint } from "./mapCommands";

describe("mapCommands", () => {
  it("centers on the point (longitude first), and says before moving that the move is the app's", () => {
    const map = { easeTo: vi.fn(), fire: vi.fn() };
    centerOnPoint(map as unknown as MapLibreMap, [32, 34]);

    expect(map.easeTo).toHaveBeenCalledWith(expect.objectContaining({ center: [34, 32], zoom: CENTER_ZOOM }));
    expect(map.fire).toHaveBeenCalledWith(APP_MOVE_EVENT);
    expect(map.fire.mock.invocationCallOrder[0]).toBeLessThan(map.easeTo.mock.invocationCallOrder[0]);
  });
});
