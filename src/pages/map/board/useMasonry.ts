import { useCallback, useLayoutEffect, useRef } from "react";

/** At least this wide, otherwise fewer columns (two on every phone). */
const MIN_COLUMN_PX = 225;
const MAX_COLUMNS = 5;

/** Places boxes of different heights in columns: each one goes to the column that is shortest so far, in order. */
export function masonry(heights: number[], columns: number, gap: number): { column: number; top: number }[] {
  const bottoms = new Array<number>(columns).fill(0);
  return heights.map((height) => {
    const column = bottoms.indexOf(Math.min(...bottoms));
    const top = bottoms[column];
    bottoms[column] = top + height + gap;
    return { column, top };
  });
}

/**
 * Lays the direct children of a container out like notices on a board. Needs real heights, so it measures the DOM and
 * writes the places to it directly (no React state per pixel). When the order changes, the notices glide to their
 * new places (the CSS transition of `[data-placed]`).
 * `order` = the ids of the children, in order: a change lays them out again. Returns the container's ref.
 */
export function useMasonry(order: string) {
  const ref = useRef<HTMLUListElement>(null);

  const layOut = useCallback(() => {
    const container = ref.current;
    if (!container) return;
    const width = container.clientWidth;
    if (width === 0) return;
    const gap = width < 620 ? 16 : 28;
    const columns = Math.min(MAX_COLUMNS, Math.max(2, Math.floor((width + gap) / (MIN_COLUMN_PX + gap))));
    const columnWidth = (width - gap * (columns - 1)) / columns;
    const items = [...container.children] as HTMLElement[];
    for (const item of items) item.style.width = `${columnWidth}px`;

    const heights = items.map((item) => item.offsetHeight); // read all after writing all: one layout pass
    const places = masonry(heights, columns, gap + 6);
    items.forEach((item, index) => {
      const { column, top } = places[index];
      item.style.transform = `translate(${-column * (columnWidth + gap)}px, ${top}px)`; // from the right
    });
    container.style.height = `${Math.max(0, ...places.map(({ top }, index) => top + heights[index]))}px`;
    // From the next change on they move; the first time they are simply there
    requestAnimationFrame(() => {
      for (const item of items) item.dataset.placed = "";
    });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `order` is what says the children changed
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    layOut();
    // The window, or one notice (a late font, a broken photo), changed its size
    const observer = new ResizeObserver(layOut);
    observer.observe(container.parentElement as HTMLElement);
    for (const item of container.children) observer.observe(item);
    return () => observer.disconnect();
  }, [layOut, order]);

  return ref;
}
