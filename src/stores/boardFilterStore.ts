import { create } from "zustand";
import { BOARD_RADIUS_M, type BoardFilter, type BoardSort } from "../lib/boardList";
import type { Category } from "../types";

const START: BoardFilter = { categories: [], maxMeters: BOARD_RADIUS_M, sort: "near" };

/** What the user asked to see. Shared by the board and the map, so switching between them keeps it. */
export const useBoardFilter = create<BoardFilter>(() => START);

export const toggleCategory = (category: Category) =>
  useBoardFilter.setState(({ categories }) => ({
    categories: categories.includes(category) ? categories.filter((other) => other !== category) : [...categories, category],
  }));
export const setMaxMeters = (maxMeters: number) => useBoardFilter.setState({ maxMeters });
export const setSort = (sort: BoardSort) => useBoardFilter.setState({ sort });
/** Show everything again (how it is sorted is not a filter, so it stays). */
export const clearFilter = () => useBoardFilter.setState({ categories: START.categories, maxMeters: START.maxMeters });
