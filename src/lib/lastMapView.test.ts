import { beforeEach, describe, expect, it } from "vitest";
import { forgetMapView, recallMapView, rememberMapView } from "./lastMapView";

describe("lastMapView", () => {
  beforeEach(forgetMapView);

  it("is empty until a view is remembered", () => {
    expect(recallMapView()).toBeNull();
  });

  it("returns the latest view that was remembered", () => {
    rememberMapView({ center: [32, 34], zoom: 16 });
    rememberMapView({ center: [32.1, 34.1], zoom: 18 });
    expect(recallMapView()).toEqual({ center: [32.1, 34.1], zoom: 18 });
  });
});
