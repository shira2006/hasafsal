import type L from "leaflet";
import { describe, expect, it, vi } from "vitest";
import { centerOnPoint, consumeAppMove, markAppMove } from "./mapCommands";

const fakeMap = () => ({ setView: vi.fn() }) as unknown as L.Map & { setView: ReturnType<typeof vi.fn> };

describe("mapCommands", () => {
  it("centerOnPoint puts the point in the middle of the map at the default zoom", () => {
    const map = fakeMap();
    centerOnPoint(map, [32, 34]);
    expect(map.setView).toHaveBeenCalledWith([32, 34], 17);
    consumeAppMove();
  });

  it("a command marks the move as made by the app, once", () => {
    consumeAppMove(); // clear anything left over
    centerOnPoint(fakeMap(), [32, 34]);

    expect(consumeAppMove()).toBe(true); // the move that follows is the app's
    expect(consumeAppMove()).toBe(false); // the next one (a drag) is not
  });

  it("without any command, a move is the user's", () => {
    consumeAppMove();
    expect(consumeAppMove()).toBe(false);
  });

  it("a mark that no move used up clears itself", () => {
    vi.useFakeTimers();
    markAppMove();
    vi.advanceTimersByTime(1500);
    expect(consumeAppMove()).toBe(false);
    vi.useRealTimers();
  });
});
