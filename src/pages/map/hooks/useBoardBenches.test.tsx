import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchBenchesInBounds } from "../../../api/benches";
import { setChosenPlace, useUserLocationStore } from "../../../stores/userLocationStore";
import type { Bench, LatLng } from "../../../types";
import { useBoardBenches } from "./useBoardBenches";

vi.mock("../../../api/benches", () => ({ fetchBenchesInBounds: vi.fn(), fetchBenchById: vi.fn(), fetchNearestBench: vi.fn() }));
const fetchList = vi.mocked(fetchBenchesInBounds);

const TEL_AVIV: LatLng = [32.08, 34.78];
const HAIFA: LatLng = [32.8, 35];
const bench = { id: "a", lat: TEL_AVIV[0], lng: TEL_AVIV[1], categories: [], expires_at: null, created_at: "2026-12-26T10:00:00Z" } as unknown as Bench;

function renderBoard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  return renderHook(() => useBoardBenches(), { wrapper }).result;
}
const lookFrom = (point: LatLng) => act(() => setChosenPlace({ point, label: "x" }));

describe("useBoardBenches", () => {
  beforeEach(() => {
    cleanup(); // a hook left from the last test would load too
    fetchList.mockReset();
    useUserLocationStore.setState({ anchor: null, chosenPlace: null });
  });

  it("is loading, not empty, from the moment the place is known", async () => {
    fetchList.mockResolvedValue([bench]);
    const result = renderBoard();
    lookFrom(TEL_AVIV);
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.shown).toHaveLength(1));
    expect(result.current.isLoading).toBe(false);
  });

  it("another address far away: loading and then an error, never an empty board", async () => {
    fetchList.mockResolvedValueOnce([bench]).mockRejectedValue(new Error("no network"));
    const result = renderBoard();
    lookFrom(TEL_AVIV);
    await waitFor(() => expect(result.current.shown).toHaveLength(1));

    lookFrom(HAIFA);
    expect(result.current).toMatchObject({ isLoading: true, isError: false });
    await waitFor(() => expect(result.current).toMatchObject({ isLoading: false, isError: true }));
  });

  it("a short walk whose refresh fails keeps the notices", async () => {
    fetchList.mockResolvedValueOnce([bench]).mockRejectedValue(new Error("no network"));
    const result = renderBoard();
    lookFrom(TEL_AVIV);
    await waitFor(() => expect(result.current.shown).toHaveLength(1));

    lookFrom([TEL_AVIV[0] + 0.002, TEL_AVIV[1]]);
    await waitFor(() => expect(fetchList).toHaveBeenCalledTimes(2));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(result.current).toMatchObject({ isLoading: false, isError: false });
    expect(result.current.shown).toHaveLength(1);
  });
});
