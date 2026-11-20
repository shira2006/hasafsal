/** A point on the map: [latitude, longitude]. */
export type LatLng = [number, number];

/** One bench post ("item" in the database): a photo and/or description at a location. */
export interface Item {
  id: string;
  lat: number;
  lng: number;
  description: string | null;
  photo_url: string | null;
  photo_path: string | null;
  /** Legacy field: no longer written, shown after the description for old items. */
  location_note: string | null;
  /** Street address saved when the bench was posted (older items may not have it). */
  address: string | null;
  created_at: string;
}

/** The rectangle of the map that is currently visible. */
export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

/** How the location in the add-bench flow was chosen. */
export type LocationSource = "current" | "map" | "search";

/** What happened before updating a bench: the user took something, or added something. */
export type UpdateMode = "took" | "added";

/** Photo + description the user entered in the add or update sheet. */
export interface BenchDraft {
  photo: Blob | null;
  description: string;
}

/** A bench plus whether to keep its existing photo: what the update sheet submits. */
export type BenchUpdateDraft = BenchDraft & { keepExistingPhoto: boolean };

/** A button action in the bench sheet (took / added / missing). */
export type BenchAction = (bench: Item) => void | Promise<void>;

/**
 * The one panel that is open next to (desktop) or over (mobile) the map. Only one at a time, by design:
 * a single value makes "two panels open" impossible.
 */
export type ActivePanel =
  | { type: "none" }
  | { type: "bench"; benchId: string }
  | { type: "update"; bench: Item; mode: UpdateMode }
  | { type: "add" };
